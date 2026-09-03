import React from 'react'
import * as L from 'lucide-react'

// FA icon name -> lucide component mapping
const map = {
  faArchive: L.Archive,
  faAsterisk: L.Asterisk,
  faBars: L.Menu,
  faBell: L.Bell,
  faBellSlash: L.BellOff,
  faBolt: L.Zap,
  faBookmark: L.Bookmark,
  faBookmarks: L.Bookmark,
  faBox: L.Box,
  faBuilding: L.Building,
  faBuildingCircleCheck: L.Building2,
  faCalendarAlt: L.CalendarDays,
  faCartPlus: L.ShoppingCart,
  faChartBar: L.BarChart3,
  faChartLine: L.LineChart,
  faChartPie: L.PieChart,
  faCheck: L.Check,
  faClock: L.Clock,
  faCloud: L.Cloud,
  faCloudDownloadAlt: L.CloudDownload,
  faCloudUploadAlt: L.CloudUpload,
  faCode: L.Code,
  faCog: L.Settings,
  faCogs: L.Settings,
  faComment: L.MessageSquare,
  faCommentAlt: L.MessageSquare,
  faComments: L.MessagesSquare,
  faCopy: L.Copy,
  faCreditCard: L.CreditCard,
  faCube: L.Box,
  faCubes: L.Boxes,
  faDatabase: L.Database,
  faDownload: L.Download,
  faEdit: L.Pencil,
  faEnvelope: L.Mail,
  faEnvelopeOpen: L.MailOpen,
  faExclamationTriangle: L.TriangleAlert,
  faExternalLinkAlt: L.ExternalLink,
  faFile: L.File,
  faFileAlt: L.FileText,
  faFileExcel: L.FileSpreadsheet,
  faFileInvoiceDollar: L.FilePlus2,
  faFilePdf: L.FileText,
  faFileWord: L.FileText,
  faFilter: L.Filter,
  faFlag: L.Flag,
  faGears: L.Settings,
  faGem: L.Gem,
  faHdd: L.HardDrive,
  faHeart: L.Heart,
  faHome: L.Home,
  faImage: L.Image,
  faKey: L.Key,
  faLanguage: L.Languages,
  faLink: L.Link,
  faList: L.List,
  faLock: L.Lock,
  faMicroscope: L.Microscope,
  faMinus: L.Minus,
  faMoneyBillWave: L.Banknote,
  faNetworkWired: L.Network,
  faNewspaper: L.Newspaper,
  faPaintBrush: L.Paintbrush,
  faPalette: L.Palette,
  faPaperPlane: L.Send,
  faPaste: L.Clipboard,
  faPaw: L.PawPrint,
  faPlus: L.Plus,
  faProjectDiagram: L.Workflow,
  faRefresh: L.RefreshCw,
  faRobot: L.Bot,
  faRocket: L.Rocket,
  faSearch: L.Search,
  faServer: L.Server,
  faSettings: L.Settings,
  faShare: L.Share2,
  faShieldAlt: L.Shield,
  faShoppingBag: L.ShoppingBag,
  faShoppingCart: L.ShoppingCart,
  faSitemap: L.Workflow,
  faSms: L.MessageSquare,
  faSort: L.ArrowUpDown,
  faSortDown: L.ArrowDown,
  faSortUp: L.ArrowUp,
  faSpa: L.Flower2,
  faSpider: L.Bug,
  faStar: L.Star,
  faStarHalfAlt: L.StarHalf,
  faSuitcase: L.Briefcase,
  faSync: L.RotateCw,
  faTable: L.Table,
  faTachometerAlt: L.Gauge,
  faTag: L.Tag,
  faTags: L.Tags,
  faThumbsDown: L.ThumbsDown,
  faThumbsUp: L.ThumbsUp,
  faTimes: L.X,
  faTrash: L.Trash2,
  faUnlock: L.LockOpen,
  faUpload: L.Upload,
  faUser: L.User,
  faUserCircle: L.CircleUser,
  faUserLock: L.UserLock,
  faUserShield: L.UserShield,
  faUsers: L.Users,
  faVideo: L.Video,
  faWallet: L.Wallet,
  faWarehouse: L.Warehouse,
}

// resolve legacy/dash-case/kebab names to lucide keys
const toPascal = (name) => {
  let plain = name
  if (plain.startsWith('fa-')) plain = plain.slice(3)
  else if (plain.startsWith('fa')) plain = plain.slice(2)
  return 'fa' + plain.split('-').map(seg => seg.charAt(0).toUpperCase() + seg.slice(1)).join('')
}

export const resolveIcon = (name) => {
  if (!name) return L.HelpCircle
  const direct = map[name] || map[toPascal(name)]
  return direct || L.HelpCircle
}

// Compat: fas.faXxx namespace (same shape as @fortawesome/free-solid-svg-icons)
export const fas = map

// Compat: <FontAwesomeIcon icon={...} /> renders a lucide icon
export const FontAwesomeIcon = ({ icon, style, size, ...rest }) => {
  const Comp = typeof icon === 'string' ? resolveIcon(icon) : (icon || L.HelpCircle)
  const fontSize = style && style.fontSize
  const px = typeof fontSize === 'number' ? fontSize : parseInt(String(fontSize || ''), 10)
  return <Comp size={size || px || 16} style={style} {...rest} />
}

// named aliases kept for existing imports
export const faBell = L.Bell
export const faExclamationTriangle = L.TriangleAlert

export default fas