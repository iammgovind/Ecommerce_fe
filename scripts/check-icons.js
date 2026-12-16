// Quick check that lucide-react@1.x exports the icon names we plan to import.
const fs = require("fs");
const set = new Set(
  fs.readFileSync(__dirname + "/lucide-icons.txt", "utf8").split(/\r?\n/)
);

const need = [
  // shell / auth
  "LayoutDashboard", "Siren", "Search", "Wrench", "BookOpen", "Brain",
  "FileText", "ChartColumn", "ShieldCheck", "Moon", "Sun", "LogOut",
  "Menu", "X", "LoaderCircle", "KeyRound", "Bell", "Users", "Activity",
  "Clock", "CircleCheck", "CircleX", "CircleStop", "BadgeCheck",
  "ThumbsUp", "ThumbsDown", "Play", "Eye", "EyeOff", "Download",
  "ExternalLink", "CircleDollarSign", "Package", "Globe", "ScrollText",
  "ReceiptText", "Sparkles", "ListChecks", "MessagesSquare", "Radar",
  "ArrowRight", "FlaskConical", "TestTubes", "RotateCcw", "HeartPulse",
  "Funnel", "ListFilter", "OctagonX", "NotebookText", "CircleGauge",
  "SquareTerminal", "ShieldX", "IdCard", "CreditCard", "Receipt",
  "Server", "UserCog", "PackageSearch", "Rocket", "Timer",
  "CalendarClock", "Zap", "Bug", "Database", "Wallet", "Landmark",
  "Gauge", "Cpu", "Terminal", "Copy", "RefreshCw", "Info",
  "ExclamationMark", "BadgeInfo", "CircleQuestionMark",
  "BadgeExclamationPoint", "Ellipsis", "TriangleAlert", "CircleAlert",
  // dashboard / explore / tools / knowledge / reports / metrics / admin
  "ChartLine", "ChartPie", "TrendingUp", "Coins", "Banknote",
  "ShoppingCart", "ShoppingBag", "Truck", "Send", "Paperclip",
  "UserPlus", "LogIn", "LockKeyhole", "SlidersHorizontal",
  "Stethoscope", "Syringe", "Plane", "MonitorCheck", "LifeBuoy",
  "Compass", "MapPin", "Wifi", "WifiOff", "CircleUserRound", "Stamp",
  "Puzzle", "Lightbulb", "ScanSearch", "ListTree", "Network",
  "GitBranch", "GitMerge", "GitPullRequest", "Workflow", "Blocks",
  "Boxes", "Layers", "Combine", "Split", "Merge", "TableProperties",
  "Sheet", "Braces", "CodeXml", "Binary", "GitCompareArrows", "Diff",
  "ArrowLeftRight", "Signpost", "Route", "Waypoints", "Map",
  "AudioLines", "Microscope", "Atom", "Orbit", "Bolt", "Webhook",
  "Cable", "Satellite", "Bot", "CheckCheck", "Check", "Hourglass",
  "AlarmClock", "BellRing", "CloudDownload", "CloudUpload", "Upload",
  "Logs", "PencilLine", "PenLine", "FilePen", "StickyNote",
  "MessageSquareText", "GraduationCap", "Library", "MemoryStick",
  "HardDrive", "ServerCog", "CirclePlay", "SquarePlay",
  "MousePointerClick", "Hand", "WalletCards", "HandCoins", "Handshake",
  "Percent", "Sigma", "Calculator", "ChartNoAxesCombined",
  "ChartCandlestick", "ChartBarIncreasing", "ChartColumnIncreasing",
  "CircleSlash", "Ban", "Ghost", "Thermometer", "Umbrella",
  "CloudRain", "SunMedium", "MoonStar", "SunMoon", "Laptop",
  "ScanBarcode", "Barcode", "QrCode", "Tags", "Tag",
  "EllipsisVertical", "RotateCw", "WandSparkles", "Sparkle", "Gift",
  "Medal", "Target", "Crosshair", "Focus", "ScanEye", "LayoutGrid",
  "List", "Rows3", "Columns3", "Table", "IterationCcw", "Pause",
  "Volume2", "Image", "FileImage", "MapPinned", "Navigation",
  "History", "Fingerprint", "Flame", "Undo2", "Eraser", "SquarePen",
  "CirclePlus", "CloudAlert", "Inbox", "Check", "Loader",
  "ArrowUpDown", "Cog", "Settings", "ShieldEllipsis",
  "ShieldQuestionMark", "FileJson", "FileSpreadsheet", "GraduationCap",
];

const missing = [...new Set(need)].filter((n) => !set.has(n));
console.log(missing.length === 0 ? "ALL OK" : "MISSING: " + missing.join(", "));
