# ZeroWrt for CMCC XR30

基于 **ImmortalWrt 25.12-SNAPSHOT**（Linux 6.12.118）为 **中国移动 CMCC XR30**（MediaTek MT7981B）定制的固件。

| 项目 | 内容 |
|---|---|
| 固件标识 | `ZeroWrt 25.12-SNAPSHOT r0-1ae48a3` |
| 目标平台 | `mediatek/filogic`，`aarch64_cortex-a53` |
| 管理地址 | <http://10.0.0.1> |
| 默认密码 | `password` |
| 主机名 | `ZeroWrt` |
| 默认无线 | `ZeroWrt_2.4G` / `ZeroWrt_5G`（WPA2-PSK，密码 `password`，**请立即修改**） |

### 镜像文件

| 文件 | 大小 | MD5 | 用途 |
|---|---|---|---|
| `...-cmcc_xr30-squashfs-sysupgrade.bin` | 48.9 MiB (51,241,218 B) | `7a31dec4f560bc78f1d5d17ad11278d3` | 已运行 OpenWrt / ImmortalWrt 时升级（**推荐**） |
| `...-cmcc_xr30-squashfs-factory.bin` | 51.4 MiB (53,870,592 B) | `48cf69d16a3cd439a04d8e51c495324a` | 原厂固件首次刷入（U-Boot / TFTP） |
| `...-cmcc_xr30-initramfs-kernel.bin` | 39.2 MiB (41,095,696 B) | `7344c98f63f565551a8a61f8099b0e98` | 内存运行，用于救砖 / 验证 |

> 刷机有风险。建议先备份原厂固件与 `factory` 分区（ART/校准数据），并确认具备 TTL 串口救砖条件。

---

## 一、硬件规格

| 项目 | 参数 |
|---|---|
| SoC | MediaTek MT7981B，双核 ARM Cortex-A53（SoC 标称 1.3 GHz；该内核未暴露 cpufreq 节点，无法从系统读出实际频率） |
| 无线 | Wi-Fi 6（802.11ax），2.4G 2×2 + 5G 2×2，双频并发 |
| 内存 | 512 MB（DTS 定义 `0x20000000`，系统可用 484 MiB） |
| 闪存 | 128 MB SPI-NAND（UBI，`mediatek,nmbm` 坏块管理） |
| 有线 | 1× WAN（`eth1`，SoC 内置 PHY，千兆）+ 3× LAN（`lan1`–`lan3`，经 MT7531 交换芯片，千兆）；SoC ↔ MT7531 为 2.5 Gbps 内部链路（`eth0`） |
| USB | 1× USB 3.0 |
| 串口 | UART 115200 8N1（`/dev/ttyS0`，`stdout-path = "serial0:115200n8"`） |
| 按键 | Reset、Mesh（`gpio_button_hotplug`；Reset 短按 < 1 秒重启，长按 ≥ 5 秒恢复出厂） |

### 分区布局（实测）

| MTD | 大小 | 名称 | 说明 |
|---|---|---|---|
| mtd0 | 1 MiB | `bl2` | 引导，只读 |
| mtd1 | 512 KiB | `u-boot-env` | U-Boot 环境变量 |
| mtd2 | 2 MiB | `factory` | 出厂数据 / 无线校准，只读，**务必备份** |
| mtd3 | 2 MiB | `fip` | 安全启动固件 |
| mtd4 | 114 MiB | `ubi` | 系统区 |

UBI 卷：

| 卷 | 大小 | 说明 |
|---|---|---|
| `kernel` | 4.4 MiB | 内核 |
| `rootfs` | 44.6 MiB | 只读 squashfs（含 PassWall） |
| `rootfs_data` | 58.5 MiB | 可写 overlay，挂载后可用 **49.2 MiB** |

`rootfs_data` 在镜像中已按 UBI 剩余空间建满（58.5 MiB），首次启动无需手工扩容。

---

## 二、开箱即用的特性

### 1. 中文界面 + Argon 主题

- 默认语言 **简体中文**，已内置 `zh-cn` 语言包：base、firewall、package-manager、argon-config、diskman、partexp、filemanager、ttyd、upnp、passwall（共 10 个 `.lmo`）。
- 默认主题 **Argon** 3.2.0（`luci-theme-argon` + `luci-i18n-argon-config-zh-cn`，自带 Argon 配置页，可换壁纸、调模糊与配色）。
- 概览页为定制卡片式仪表盘：CPU / 内存 / 存储 / 端口速率 / 网络 / 无线客户端分区展示，适配明暗模式。

### 2. 网络加速（默认已开）

| 项 | 默认值 | 说明 |
|---|---|---|
| 软件流量分载 | 开启（`flow_offloading=1`） | 路由/NAT 转发走软件 fastpath，大幅提升 NAT 吞吐 |
| 硬件流量分载 | 关闭且已从 UI 移除 | 本设备 DTS 未启用 WED/硬件加速节点，且硬件分载会使全锥形 NAT 失效 |
| TCP 拥塞控制 | BBR | 内核已内置 `kmod-tcp-bbr`，开机由服务强制应用 |
| 全锥形 NAT | 开启（`fullcone=1`） | 已为 `firewall4` 打入 FullCone 补丁，WAN 区 `fullcone4/fullcone6` 已置 1 |

### 3. 防火墙页新增的两个选项

位置：**网络 → 防火墙 → 区域设置 → 常规设置**

| 选项 | 可选值 | 默认 |
|---|---|---|
| NAT 类型 | 全锥形（FullCone） / MASQUERADE（默认） | 全锥形 |
| TCP 拥塞控制算法 | CUBIC（默认） / BBR | BBR |

说明（界面内提示文案）：

- 「全锥形 NAT 允许任意外部对端通过 NAT 映射访问内网主机，可改善 P2P、游戏与 VoIP 的连接性。」
- 「BBR 可提升在有丢包或长距离链路下的吞吐与延迟表现。由防火墙服务在每次重载及开机时应用。」
- 「本设备不支持硬件分载，且硬件分载会使全锥形 NAT 失效。」

保存并应用后**立即生效**，无需重启。实现：

- UI：`files/www/luci-static/resources/view/firewall/zones.js`（`nat_type` 写入 `defaults.fullcone` 并同步各 zone 的 `fullcone4/fullcone6`；`tcp_congestion_control` 写入 `defaults`）
- 生效服务：`/etc/init.d/zerowrt-tcpcc`（`START=13`，开机与防火墙重载时执行 `sysctl net.ipv4.tcp_congestion_control`）
- 触发：`/usr/share/ucitrack/zerowrt-tcpcc.json` 监听 `firewall` 配置变更

### 4. PassWall 26.12.1（精简核心，已预置）

全部在 rootfs 内，开箱即用，**无需联网安装**。整体打包为单个 apk `zerowrt-passwall-26.12.1-r1`。

| 类别 | 组件 |
|---|---|
| 代理内核 | `xray` 26.11.9（go1.27.4 linux/arm64）、`sing-box` 1.14.7 |
| DNS | `chinadns-ng` 2025.08.09（wolfssl 5.8.2） |
| 工具 | `microsocks`、`dns2socks`、`ipt2socks`、`tcping`、`geoview` |
| 规则数据 | `geoip.dat`（16.7 MB）、`geosite.dat`（11.6 MB），另有 `chnroute` / `gfwlist` |
| 界面 | 客户端 `passwall.lua` + 服务端 `passwall_server`，含中文语言包 `passwall.zh-cn.lmo` |

> 以上二进制、geo 数据与 LuCI 界面都打包在 `zerowrt-passwall` 这一个 apk 内，**不会**在 `apk list` 里显示为独立包名。
>
> 元包已用 `PROVIDES` 声明这些组件名（`xray-core`、`sing-box`、`chinadns-ng`、`microsocks` 等），因此 PassWall 页面「版本」能正确识别本地 `26.12.1`；后续按官方 apk 在线更新时依赖可被满足，更新脚本也带 `--force-overwrite` 覆盖本包文件。

**依赖已一并满足**：

- `dnsmasq-full`（含 nftset / conntrack，域名分流必需）
- `ip-full`、`lyaml`、`libuci-lua`、`curl`、`resolveip`、`coreutils-base64/nohup/timeout`
- 内核模块：`kmod-tun`、`kmod-inet-diag`、`kmod-netlink-diag`、`kmod-nft-tproxy`、`kmod-nft-socket`、`kmod-nf-tproxy`

**未内置、可按需在线安装**：`hysteria`、`naiveproxy`、`shadowsocks-rust`、`brook`、`trojan-plus`、`v2ray-plugin`、`simple-obfs`、`haproxy` 等，在 PassWall「组件更新」中下载即可（写入 overlay）。

> 服务已注册开机自启（`S99passwall`、`S99passwall_server`、`S13zerowrt-tcpcc`），但客户端「启用」与「服务端」默认均为**关闭**（`passwall.@global[0].enabled=0`、`passwall_server.global.enable=0`）——请先添加节点，再在「基本设置」里打开。

### 5. 存储与文件管理

- `luci-app-diskman`：磁盘分区、格式化、挂载
- `luci-app-partexp`：分区扩容（可把 overlay 扩到 U 盘）
- `luci-app-filemanager`：网页文件管理器
- `luci-app-ttyd`：网页终端
- `luci-app-upnp`：UPnP / NAT-PMP（`miniupnpd-nftables`）
- 文件系统支持：ext4、f2fs、btrfs、exFAT、NTFS3、vfat、ntfs-3g
  - 内核：`f2fs` 内置；`kmod-fs-btrfs`、`kmod-fs-exfat`、`kmod-fs-ntfs3`、`kmod-fs-vfat`、`kmod-fs-ext4` 已装
  - 工具：`f2fs-tools`（mkfs.f2fs / fsck.f2fs）、`btrfs-progs`、`exfatprogs`、`e2fsprogs`、`ntfs-3g`、`smartmontools`

### 6. IPv6

- `odhcp6c`（DHCPv6 客户端）+ `odhcpd-ipv6only`（下发/中继）+ `luci-proto-ipv6`
- WAN6 默认 `dhcpv6`，支持 PD 前缀下发
- PassWall 的 IPv6 透明代理默认**关闭**（`ipv6_tproxy=0`），需在「基本设置 → 转发规则」中勾选开启

### 7. 系统级调优（v25.12-r2 新增）

针对 MT7981B 双核 A53 + 512MB 内存的硬件特点做的性能优化：

| 优化项 | 文件 / 配置 | 说明 |
|---|---|---|
| socket buffer | `files/etc/sysctl.d/99-zerowrt.conf` | `rmem_max/wmem_max` 提到 8 MB（默认 208 KB），千兆单连接吞吐显著提升 |
| TCP 优化 | 同上 | BBR、`tcp_fastopen=3`、`tcp_mtu_probing=1`、`tcp_tw_reuse=1`、`netdev_max_backlog=4096` |
| conntrack | 同上 | `nf_conntrack_max=65536`，UDP timeout 调优，减少 NAT 表满导致的丢包 |
| 内存 | 同上 | `vm.min_free_kbytes=8192`、`vfs_cache_pressure=50`、`swappiness=10` |
| IRQ 亲和 | `files/etc/hotplug.d/net/99-zerowrt-affinity` | eth0/eth1 中断绑到 CPU1，Wi-Fi 留给 CPU0，避免单核打满 |
| RPS | 同上 | br-lan/eth1 RX 队列双核负载，rps_flow_cnt=4096 |
| zram swap | `kmod-zram` + `zram-swap` | 256 MB LZO 压缩内存盘作为 OOM 兜底，等效 ~512 MB 可用 |
| DNS 缓存 | `files/etc/dnsmasq.d/99-zerowrt-cache.conf` | `cache-size=10000`、`min-cache-ttl=300`、`all-servers`、`dns-forward-max=300` |
| Wi-Fi 信道 | `base-files/etc/uci-defaults/90-zerowrt-wifi` | 2.4G 固定 6、5G 固定 149（国内非 DFS 高段，干扰最少） |

### 8. 其他

- `zerowrt-tcpcc` 服务确保重启后拥塞控制算法不被重置为 `cubic`
- 登录横幅（`/etc/banner`）显示设备型号与 LuCI 地址

---

## 三、刷机

### 方式 A：从 OpenWrt / ImmortalWrt 升级（推荐）

LuCI → **系统 → 备份/升级 → 刷写新固件**，选择 `*-sysupgrade.bin`，建议**不勾选**「保留当前配置」。

命令行：

```sh
scp *-sysupgrade.bin root@10.0.0.1:/tmp/fw.bin
ssh root@10.0.0.1 'sysupgrade -n /tmp/fw.bin'
```

设备约 2 分钟后自动重启，访问 <http://10.0.0.1>。

### 方式 B：原厂固件首次刷入

原厂 Web 不接受 OpenWrt 镜像，需先进入 U-Boot 再刷入：

1. **U-Boot + TFTP（主推）**：串口（115200 8N1）在启动阶段中断，主机起 TFTP 服务，`tftpboot` 加载 `*-factory.bin` 后写入 `ubi` 分区；
2. **U-Boot Web 恢复页**：部分批次的 U-Boot 自带网页恢复界面，按住 Reset 上电进入后上传 `*-factory.bin`（若你的设备无此页面，请用方式 1）；
3. **编程器**：直接烧写 SPI-NAND（需先备份 `factory` 分区）。

### 方式 C：救砖 / 临时验证

刷入 `*-initramfs-kernel.bin`，系统完全运行在内存中，不写闪存；确认可用后再从该环境 `sysupgrade` 正式镜像。

### 恢复出厂

```sh
firstboot -y && reboot
```

或 LuCI → 系统 → 备份/升级 → 恢复出厂设置；也可在开机状态下长按 Reset **≥ 5 秒**（短按 < 1 秒为重启）。

---

## 四、首次配置建议

### 1. 改密码

系统 → 管理权 → 修改 `root` 密码（默认 `password`）。

### 2. 无线

网络 → 无线 → 编辑 `ZeroWrt_2.4G` / `ZeroWrt_5G`：

- 当前配置：2.4G `HE20` / 信道 1 / 20 dBm；5G `HE80` / 信道 36 / 23 dBm
- 建议 2.4G 用 1 / 6 / 11，5G 用 149–165（国内可用且干扰少）
- 加密方式默认 `psk2`，初始密码为 `password`，请改为 8 位以上强密码
- 每频段最多可建 **16 个 AP**（含主 SSID），受驱动 `#{ AP, mesh point } <= 16` 限制

### 3. PassWall

1. **服务 → PassWall → 节点列表** → 添加节点（SS / SSR / VMess / VLESS / Trojan / Socks / Hysteria2 / Tuic 等）。
2. **基本设置** → 选择节点 → 打开「启用」→ 保存并应用。
3. 首次启用会生成 `/var/etc/passwall.include` 并在 `nftables` 中建立分流规则。

出厂默认分流：DNS 走 `chinadns-ng`（`dns_mode=tcp`，`remote_dns=1.1.1.1`），TCP 走 `redirect`，UDP 走 `tproxy`，`prefer_nft=1`，chnlist 直连。`geoip.dat` / `geosite.dat` 已随固件打包，无需首次联网下载。

### 4. 确认加速状态

```sh
sysctl net.ipv4.tcp_congestion_control        # 应为 bbr
uci get firewall.@defaults[0].flow_offloading # 应为 1
uci get firewall.@defaults[0].fullcone        # 应为 1
```

---

## 五、包管理与软件源

固件使用 **apk**（`CONFIG_USE_APK=y`），不是 opkg。

```sh
apk update
apk add <包名>
apk del <包名>
apk info | grep <关键字>
apk list --installed
```

软件源位于 `/etc/apk/repositories.d/distfeeds.list`，已指向 **中科大镜像**：

```
https://mirrors.ustc.edu.cn/openwrt/releases/25.12.6/targets/mediatek/filogic/packages/packages.adb
https://mirrors.ustc.edu.cn/openwrt/releases/25.12.6/packages/aarch64_cortex-a53/base/packages.adb
https://mirrors.ustc.edu.cn/openwrt/releases/25.12.6/packages/aarch64_cortex-a53/luci/packages.adb
https://mirrors.ustc.edu.cn/openwrt/releases/25.12.6/packages/aarch64_cortex-a53/packages/packages.adb
```

> 共 4 条（target + base + luci + packages）。如需 `routing`（kcptun 等）或 `telephony` 源，可在同目录新建 `.list` 文件补充。

LuCI 对应页面：**系统 → 软件包**。

**关于内核模块（重要）**：官方 25.12.6 已把 `kmod-*` 从 `targets/.../packages/` 拆到独立目录 `targets/mediatek/filogic/kmods/6.12.112-1-<hash>/`，且该目录的内核版本是 **6.12.112**，与本固件的 **6.12.118** 不一致。因此：

- 普通用户态软件包（`htop`、`luci-app-*` 等）可正常 `apk add`；
- `kmod-*` 内核模块**无法**从该源安装（版本不匹配），需自行编译，或使用与本固件同批次的源。

> 固件开启了 `CONFIG_SIGNED_PACKAGES`，第三方 apk 需重新签名后才能安装。

---

## 六、已知限制

1. **overlay 可用 49.2 MiB**：`rootfs`（squashfs）已用满 44.8 MiB（`/rom` 100%），可写空间全部来自 `rootfs_data`，实测剩余 **49.2 MiB**。空间不足时可用 `luci-app-partexp` 把 overlay 扩到 U 盘。
2. **硬件分载不可用**：本设备 DTS 未提供 WED 硬件加速节点（`/proc/device-tree` 无 `wed` 节点），且硬件分载会破坏全锥形 NAT，固件中已移除该选项，仅保留软件分载。
3. **PassWall 组件需自备**：`haproxy`（负载均衡）、`hysteria`、`naiveproxy`、`shadowsocks-rust` 等未内置，需在线安装。
4. **PassWall 默认不启用**：需自行添加节点并手动打开，避免无节点时空跑规则导致异常。
5. **4 个网口均为千兆**：2.5 Gbps 仅是 SoC 与 MT7531 交换芯片之间的内部链路，不对外提供 2.5G 口。
6. **默认密码为 `password`**：LuCI 登录与无线密码初始均为 `password`，务必首次登录后立即修改。
7. **内核模块无法从官方源安装**：镜像源的内核为 6.12.112，本固件为 6.12.118，`kmod-*` 需自行编译（详见第五章）。

---

## 七、定制内容一览（构建来源）

| 类型 | 路径 |
|---|---|
| 元包：PassWall 精简核心 | `package/custom/zerowrt-passwall/` |
| 元包：加速默认值 | `package/custom/zerowrt-accel/` |
| 主题与工具 | `package/custom/luci-theme-argon`、`luci-app-diskman`、`luci-app-partexp` |
| 防火墙页定制 | `files/www/luci-static/resources/view/firewall/zones.js` |
| 拥塞控制服务 | `files/etc/init.d/zerowrt-tcpcc` |
| ucitrack 触发 | `files/usr/share/ucitrack/zerowrt-tcpcc.json` |
| 防火墙中文翻译 | `files/usr/lib/lua/luci/i18n/firewall.zh-cn.lmo` |
| 全锥形 NAT 补丁 | `package/network/config/firewall4/patches/999-01-firewall4-add-fullcone-support.patch` |
| 设备 DTS | `target/linux/mediatek/dts/mt7981b-cmcc-xr30.dts(i)` |

---

## 八、故障排查

| 现象 | 排查 |
|---|---|
| 打不开 10.0.0.1 | 网线插 LAN 口；电脑设为 DHCP；换浏览器或清缓存 |
| 无法上网 | 检查 WAN 口指示灯与协商速率；PPPoE 账号密码；`logread -e netifd` |
| PassWall 启用后断网 | `logread -e passwall`；确认节点可用；`nft list table inet passwall` 是否有残留 |
| PassWall 页面空白/报错 | `apk list --installed \| grep passwall` 确认包完整；清浏览器缓存；`/etc/init.d/passwall restart` |
| BBR 没生效 | `lsmod \| grep tcp_bbr`；`/etc/init.d/zerowrt-tcpcc restart` |
| 全锥形 NAT 未生效 | `uci get firewall.@defaults[0].fullcone` 与 `firewall.@zone[1].fullcone4`；`fw4 print` 查看规则 |
| overlay 空间不足 | `df -h /overlay`；用 partexp 扩容到 U 盘 |
| 忘记密码 | 长按 Reset ≥ 5 秒恢复出厂（会清空配置）；短按 < 1 秒为重启 |

常用日志命令：

```sh
logread -f              # 实时系统日志
logread -e passwall     # PassWall 日志
dmesg | tail -50        # 内核日志
fw4 print               # 打印当前防火墙规则集
```

---

## 九、本仓库结构与复现构建

| 路径 | 内容 |
|---|---|
| `README.md` | 本说明文档 |
| `diy/` | 直接覆盖到 ImmortalWrt 源码树的定制内容（新增文件，不覆盖上游） |
| `diy/package/custom/` | 元包：`zerowrt-passwall`、`zerowrt-accel`、`luci-app-diskman`、`luci-app-partexp`、`luci-theme-argon` |
| `diy/files/` | 防火墙页 UI、`zerowrt-tcpcc` 服务、ucitrack、`firewall.zh-cn.lmo` |
| `diy/target/linux/mediatek/dts/` | `mt7981b-cmcc-xr30.dts` / `.dtsi` / `-emmc.dts` |
| `diy/target/.../uci-defaults/` | `90-zerowrt-wifi`、`91-zerowrt-fullcone`、`95-zerowrt-luci-lang` |
| `diy/package/kernel/nft-fullcone/` | 全锥形 NAT 内核模块 |
| `diy/package/**/patches/` | `firewall4`、`nftables`、`libnftnl`、`pkgconf`、`quilt` 的补丁 |
| `patches/0001-zerowrt-upstream-modifications.patch` | 对上游已有文件的全部改动（`rootfs.mk`、`banner`、`02_network`、`04_defaults`、`filogic.mk` 等） |
| `config/zerowrt.config` | 完整 `.config`（1012 项） |

### 复现构建

```sh
git clone https://github.com/immortalwrt/immortalwrt.git -b master
cd immortalwrt

# 1. 覆盖定制文件
cp -a /path/to/this-repo/diy/. ./

# 2. 应用对上游文件的修改
git apply /path/to/this-repo/patches/0001-zerowrt-upstream-modifications.patch

# 3. 使用同一份配置
cp /path/to/this-repo/config/zerowrt.config .config

# 4. 补齐 PassWall 预编译二进制（不入库，见下）
#    从 PassWall 官方 aarch64_cortex-a53 sdk_25.12 的 .run 包解出，放到：
#    package/custom/zerowrt-passwall/files/usr/bin/          -> xray sing-box chinadns-ng
#                                                              microsocks dns2socks ipt2socks tcping geoview
#    package/custom/zerowrt-passwall/files/usr/share/v2ray/  -> geoip.dat geosite.dat
#    package/custom/zerowrt-passwall/files/usr/share/passwall/rules/ -> chnlist 等

# 5. 编译
make -j$(nproc) download
make -j$(nproc) V=s
```

产物位于 `bin/targets/mediatek/filogic/`。

> `diy/package/custom/zerowrt-passwall/files/usr/bin/` 与 geo 数据共约 121 MB，因超出仓库体积限制未纳入版本控制（见 `.gitignore`）。缺失这些文件时该元包仍可编译，但固件内的 PassWall 无法启动。

### 镜像下载

编译产物不放入仓库，请在 **Releases** 页面下载 `sysupgrade` / `factory` / `initramfs` 三个镜像，MD5 见文档开头的「镜像文件」表。
