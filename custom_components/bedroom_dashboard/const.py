"""Constants for Bedroom Dashboard."""

DOMAIN = "bedroom_dashboard"
NAME = "Bedroom Dashboard"
VERSION = "2.0.1"

PANEL_ELEMENT = "bedroom-dashboard"
PANEL_TITLE = "Bedroom"
PANEL_ICON = "mdi:bed"
PANEL_URL_PATH = "bedroom"

STATIC_URL = "/bedroom_dashboard_static"
MODULE_URL = f"{STATIC_URL}/bedroom-dashboard.js?v={VERSION}"

# The original v1 design, kept fully working at /bedroom-classic (hidden from
# the sidebar). Its files live untouched in frontend/classic/.
CLASSIC_PANEL_ELEMENT = "bedroom-dashboard-classic"
CLASSIC_PANEL_URL_PATH = "bedroom-classic"
CLASSIC_MODULE_URL = f"{STATIC_URL}/classic/bedroom-dashboard-classic.js?v={VERSION}"

DATA_STATIC_REGISTERED = "static_registered"
