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

const resolveMenuIcon = (menu) => {
  if (!menu) return L.HelpCircle
  const name = (menu.name || '').toLowerCase()
  const icon = (menu.icon || '').trim()

  if (icon && icon !== 'fa-cube' && icon !== 'fa-cubes' && icon !== 'fa' && icon !== '77') {
    if (map[icon]) return map[icon]
    if (map[toPascal(icon)]) return map[toPascal(icon)]
    return L.HelpCircle
  }

  if (name.includes('报表') || name.includes('report') || name.includes('模板')) return L.FileSpreadsheet
  if (name.includes('记录') || name.includes('record') || name.includes('日志')) return L.List
  if (name.includes('用户') || name.includes('user') || name.includes('人员')) return L.Users
  if (name.includes('授权') || name.includes('grant') || name.includes('oauth')) return L.Key
  if (name.includes('应用') || name.includes('app') || name.includes('开发')) return L.Code
  if (name.includes('工作流') || name.includes('workflow') || name.includes('流程')) return L.Workflow
  if (name.includes('短信') || name.includes('sms') || name.includes('消息')) return L.Mail
  if (name.includes('邮件') || name.includes('email') || name.includes('ses')) return L.Send
  if (name.includes('存储') || name.includes('storage') || name.includes('对象')) return L.Database
  if (name.includes('调度') || name.includes('scheduler') || name.includes('定时')) return L.Clock
  if (name.includes('网络') || name.includes('network') || name.includes('inp')) return L.Network
  if (name.includes('爬虫') || name.includes('crawler') || name.includes('采集')) return L.Bug
  if (name.includes('翻译') || name.includes('translate') || name.includes('语料')) return L.Languages
  if (name.includes('商城') || name.includes('market') || name.includes('采购')) return L.ShoppingCart
  if (name.includes('订单') || name.includes('order')) return L.ShoppingBag
  if (name.includes('财务') || name.includes('finance') || name.includes('发票')) return L.FilePlus2
  if (name.includes('企业') || name.includes('corp') || name.includes('公司')) return L.Building
  if (name.includes('推送') || name.includes('push')) return L.Bell
  if (name.includes('备份') || name.includes('backup')) return L.Archive
  if (name.includes('安全') || name.includes('security')) return L.Shield
  if (name.includes('仪表')) return L.Gauge

  return L.HelpCircle
}

export { resolveMenuIcon }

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