# SPDX-License-Identifier: GPL-2.0-only
include $(TOPDIR)/rules.mk

PKG_NAME:=zerowrt-passwall
PKG_VERSION:=26.12.1
PKG_RELEASE:=1
PKG_LICENSE:=GPL-3.0

include $(INCLUDE_DIR)/package.mk

define Package/zerowrt-passwall
  SECTION:=net
  CATEGORY:=Network
  SUBMENU:=Web Servers/Proxies
  TITLE:=PassWall 26.12.1 core bundle (xray + sing-box + tools)
  DEPENDS:=+dnsmasq-full +ip-full +lyaml +libuci-lua +curl +resolveip \
	+coreutils-base64 +coreutils-nohup +coreutils-timeout \
	+kmod-tun +kmod-inet-diag +kmod-netlink-diag \
	+kmod-nft-tproxy +kmod-nft-socket +kmod-nf-tproxy \
	+ca-bundle +lua +luci-compat +luci-lib-jsonc +luci-lua-runtime
  PROVIDES:=chinadns-ng dns2socks ipt2socks microsocks sing-box xray-core geoview tcping v2ray-geoip v2ray-geosite
endef

define Package/zerowrt-passwall/description
  Prebuilt PassWall client with xray-core, sing-box, chinadns-ng,
  microsocks, dns2socks, ipt2socks, tcping, geoview and geo data.
endef

define Package/zerowrt-passwall/conffiles
/etc/config/passwall_server
endef

define Build/Compile
endef

define Package/zerowrt-passwall/install
	$(INSTALL_DIR) $(1)
	$(CP) ./files/. $(1)/
endef

$(eval $(call BuildPackage,zerowrt-passwall))
