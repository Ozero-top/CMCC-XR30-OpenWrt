# ZeroWrt for CMCC XR30

基于 **ImmortalWrt 25.12-SNAPSHOT**（Linux 6.12.118）为 **中国移动 CMCC XR30**（MT7981B）定制的固件。

| 项目 | 内容 |
|---|---|
| 管理地址 | <http://10.0.0.1> |
| 默认密码 | `password`（LuCI 登录与无线初始密码相同，**请首次登录后立即修改**） |
| 主机名 | `ZeroWrt` |
| 默认无线 | `ZeroWrt_2.4G` / `ZeroWrt_5G`，WPA2-PSK |

### 镜像文件

| 文件 | 大小 | MD5 | 用途 |
|---|---|---|---|
| `...-cmcc_xr30-squashfs-sysupgrade.bin` | 48.9 MiB | `7a31dec4f560bc78f1d5d17ad11278d3` | 已运行 OpenWrt / ImmortalWrt 时升级（**推荐**） |
| `...-cmcc_xr30-squashfs-factory.bin` | 51.4 MiB | `48cf69d16a3cd439a04d8e51c495324a` | 原厂固件首次刷入（U-Boot / TFTP） |
| `...-cmcc_xr30-initramfs-kernel.bin` | 39.2 MiB | `7344c98f63f565551a8a61f8099b0e98` | 内存运行，用于救砖 / 验证 |

> 刷机有风险。建议先备份原厂固件与 `factory` 分区（无线校准数据），并确认具备 TTL 串口救砖条件。

---

## 一、硬件规格

| 项目 | 参数 |
|---|---|
| SoC | MediaTek MT7981B，双核 Cortex-A53 |
| 无线 | Wi-Fi 6（802.11ax），2.4G 2×2 + 5G 2×2 |
| 内存 | 512 MB（系统可用 484 MiB，另含 256 MB zram swap） |
| 闪存 | 128 MB SPI-NAND（UBI） |
| 有线 | 1× WAN（`eth1`）+ 3× LAN（`lan1`–`lan3`，MT7531 交换），全部千兆 |
| USB | 1× USB 3.0 |
| 串口 | UART 115200 8N1（`/dev/ttyS0`） |
| 按键 | Reset（短按 < 1 秒重启，长按 ≥ 5 秒恢复出厂）、Mesh |

### 分区与可用空间

| MTD | 名称 | 说明 |
|---|---|---|
| mtd2 | `factory` | 无线校准数据，**务必备份** |
| mtd4 | `ubi` | 系统区，含 `kernel` / `rootfs` / `rootfs_data` |

刷入后 overlay 可用约 **49 MiB**，可通过 `luci-app-partexp` 扩到 U 盘。

---

## 二、固件已内置的配置

### 界面

- 默认语言 **简体中文**，主题 **Argon** 3.2.0（含 Argon 配置页）。
- 概览页为卡片式仪表盘：CPU / 内存 / 存储 / 端口速率 / 无线客户端。

### 网络加速（默认开启）

| 项 | 默认值 |
|---|---|
| 软件流量分载 | 开启（`flow_offloading=1`） |
| 硬件流量分载 | 关闭且已从 UI 移除（与全锥形 NAT 互斥） |
| TCP 拥塞控制 | BBR |
| NAT 类型 | 全锥形（FullCone），可在「防火墙 → 区域设置 → 常规设置」切换 |

### PassWall 26.12.1（已预置）

单 apk `zerowrt-passwall` 打包：xray / sing-box / chinadns-ng / microsocks / dns2socks / ipt2socks / tcping / geoview + geoip.dat + geosite.dat + chnroute + gfwlist + 中文语言包。

- 服务已注册开机自启，但客户端「启用」默认**关闭**——请先添加节点再开启。
- 依赖（`dnsmasq-full`、`ip-full`、`curl`、`lyaml`、`libuci-lua`、`kmod-tun`、`kmod-nft-tproxy` 等）已一并满足。
- 未内置、可按需在线安装：`hysteria`、`naiveproxy`、`shadowsocks-rust`、`haproxy` 等。

### 存储与文件管理

- `luci-app-diskman`（磁盘）、`luci-app-partexp`（扩容）、`luci-app-filemanager`、`luci-app-ttyd`、`luci-app-upnp`。
- 文件系统：ext4 / f2fs / btrfs / exFAT / NTFS3 / vfat / ntfs-3g（含格式化工具）。

### IPv6

- `odhcp6c` + `odhcpd-ipv6only` + `luci-proto-ipv6`，WAN6 默认 DHCPv6，支持 PD 前缀下发。
- PassWall 的 IPv6 透明代理默认关闭，需在「基本设置 → 转发规则」勾选。

### 系统调优（MT7981B 双核 A53 适配）

- socket buffer 提到 8 MB；TCP fastopen / BBR / MTU 探测开启。
- eth 中断绑到 CPU1，Wi-Fi 留给 CPU0；br-lan / eth1 RX 队列 RPS 双核负载。
- conntrack 表容量 65536，UDP timeout 调优。
- dnsmasq 缓存 10000 条、`all-servers`、`min-cache-ttl=300`。
- 256 MB zram swap（LZO 压缩）作为 OOM 兜底。
- 无线默认信道：2.4G = 6，5G = 149（国内非 DFS 高段，干扰最少）。

### 包管理

- 使用 **apk**（不是 opkg），软件源已指向中科大镜像。
- 普通用户态包（`htop`、`luci-app-*`）可直接 `apk add`。
- **`kmod-*` 内核模块无法从官方源安装**（镜像源内核版本与本固件不一致），需自行编译。

---

## 三、刷机

### 方式 A：从 OpenWrt / ImmortalWrt 升级（推荐）

LuCI → **系统 → 备份/升级 → 刷写新固件**，选择 `*-sysupgrade.bin`，建议**不勾选**「保留当前配置」。

命令行：

```sh
scp *-sysupgrade.bin root@10.0.0.1:/tmp/fw.bin
ssh root@10.0.0.1 'sysupgrade -n /tmp/fw.bin'
```

### 方式 B：原厂固件首次刷入

原厂 Web 不接受 OpenWrt 镜像，需先进入 U-Boot：

1. **U-Boot + TFTP（主推）**：串口（115200 8N1）在启动阶段中断，TFTP 加载 `*-factory.bin` 后写入 `ubi` 分区；
2. **U-Boot Web 恢复页**：部分批次支持，按住 Reset 上电进入后上传 `*-factory.bin`；
3. **编程器**：直接烧写 SPI-NAND（先备份 `factory` 分区）。

### 方式 C：救砖 / 临时验证

刷入 `*-initramfs-kernel.bin`，系统完全运行在内存中，不写闪存。

### 恢复出厂

```sh
firstboot -y && reboot
```

或 LuCI → 系统 → 备份/升级 → 恢复出厂设置；或开机状态长按 Reset ≥ 5 秒。

---

## 四、首次配置建议

1. **改密码**：系统 → 管理权，修改 `root` 密码。
2. **改无线**：网络 → 无线，修改两个 SSID 的密码为 8 位以上强密码。
3. **PassWall**：服务 → PassWall → 节点列表添加节点，再到「基本设置」打开「启用」。
4. **确认加速状态**：

   ```sh
   sysctl net.ipv4.tcp_congestion_control        # 应为 bbr
   uci get firewall.@defaults[0].flow_offloading # 应为 1
   uci get firewall.@defaults[0].fullcone        # 应为 1
   zramctl                                       # 应显示 256M zram0
   ```

---

## 五、已知限制

1. **overlay 可用约 49 MiB**，空间不足时建议用 `luci-app-partexp` 扩到 U 盘。
2. **硬件分载不可用**：本设备 DTS 未提供 WED 节点，且硬件分载会破坏全锥形 NAT，已移除该选项。
3. **4 个网口均为千兆**：2.5 Gbps 仅是 SoC 与 MT7531 之间的内部链路。
4. **`kmod-*` 需自行编译**：官方源的内核版本与本固件不一致。
5. **默认密码为 `password`**：LuCI 与无线初始密码相同，务必首次登录后修改。

---

## 六、故障排查

| 现象 | 排查 |
|---|---|
| 打不开 10.0.0.1 | 网线插 LAN 口；电脑设为 DHCP；换浏览器或清缓存 |
| 无法上网 | 检查 WAN 口指示灯与协商速率；PPPoE 账号密码；`logread -e netifd` |
| PassWall 启用后断网 | `logread -e passwall`；确认节点可用；`nft list table inet passwall` 是否有残留 |
| BBR 没生效 | `lsmod \| grep tcp_bbr`；`/etc/init.d/zerowrt-tcpcc restart` |
| 全锥形 NAT 未生效 | `uci get firewall.@defaults[0].fullcone`；`fw4 print` 查看规则 |
| overlay 空间不足 | `df -h /overlay`；用 partexp 扩容到 U 盘 |
| 忘记密码 | 长按 Reset ≥ 5 秒恢复出厂（会清空配置） |
