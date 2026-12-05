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
| 内存 | 512 MB |
| 闪存 | 128 MB SPI-NAND |
| 有线 | 1× WAN + 3× LAN，全部千兆 |
| USB | 1× USB 3.0 |
| 按键 | Reset（短按重启，长按 ≥ 5 秒恢复出厂）、Mesh |

---

## 二、固件配置

### 界面

- 默认 **简体中文**，主题 **Argon** 3.2.0。
- 概览页卡片式仪表盘：CPU / 内存 / 存储 / 端口速率 / 无线客户端。

### 网络

- 软件流量分载：开启
- TCP 拥塞控制：BBR
- NAT 类型：全锥形（可在「防火墙 → 区域设置 → 常规设置」切换为 MASQUERADE）
- IPv6：WAN6 默认 DHCPv6，支持 PD 前缀下发

### PassWall 26.12.1（已预置）

xray / sing-box / chinadns-ng / microsocks / dns2socks / ipt2socks / tcping / geoview，附 geoip.dat / geosite.dat / chnroute / gfwlist 与中文语言包。

- 客户端「启用」默认**关闭**，请先添加节点再开启。
- 未内置、可按需在线安装：`hysteria`、`naiveproxy`、`shadowsocks-rust`、`haproxy` 等。

### 存储与工具

- `luci-app-diskman`（磁盘）、`luci-app-partexp`（扩容）、`luci-app-filemanager`、`luci-app-ttyd`、`luci-app-upnp`。
- 文件系统：ext4 / f2fs / btrfs / exFAT / NTFS3 / vfat / ntfs-3g。

### 无线

- 2.4G：信道 6，HE20
- 5G：信道 149，HE80

### 包管理

使用 **apk**，软件源已指向中科大镜像。

```sh
apk update
apk add <包名>
```

---

## 三、刷机

### 方式 A：从 OpenWrt / ImmortalWrt 升级（推荐）

LuCI → **系统 → 备份/升级 → 刷写新固件**，选择 `*-sysupgrade.bin`，建议**不勾选**「保留当前配置」。

```sh
scp *-sysupgrade.bin root@10.0.0.1:/tmp/fw.bin
ssh root@10.0.0.1 'sysupgrade -n /tmp/fw.bin'
```

### 方式 B：原厂固件首次刷入

需先进入 U-Boot（串口 115200 8N1），通过 TFTP 或 Web 恢复页刷入 `*-factory.bin`。

### 方式 C：救砖 / 临时验证

刷入 `*-initramfs-kernel.bin`，系统运行在内存中，不写闪存。

### 恢复出厂

```sh
firstboot -y && reboot
```

或 LuCI → 系统 → 备份/升级 → 恢复出厂设置；或长按 Reset ≥ 5 秒。

---

## 四、首次配置

1. **改密码**：系统 → 管理权，修改 `root` 密码。
2. **改无线**：网络 → 无线，修改两个 SSID 的密码为 8 位以上强密码。
3. **PassWall**：服务 → PassWall → 节点列表添加节点，再到「基本设置」打开「启用」。
