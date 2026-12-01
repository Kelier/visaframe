import icon0 from 'lucide-static/icons/book-open.svg?raw';
import icon1 from 'lucide-static/icons/camera.svg?raw';
import icon2 from 'lucide-static/icons/chevron-down.svg?raw';
import icon3 from 'lucide-static/icons/circle-help.svg?raw';
import icon4 from 'lucide-static/icons/crop.svg?raw';
import icon5 from 'lucide-static/icons/download.svg?raw';
import icon6 from 'lucide-static/icons/droplet.svg?raw';
import icon7 from 'lucide-static/icons/earth.svg?raw';
import icon8 from 'lucide-static/icons/image-plus.svg?raw';
import icon9 from 'lucide-static/icons/maximize.svg?raw';
import icon10 from 'lucide-static/icons/panels-top-left.svg?raw';
import icon11 from 'lucide-static/icons/rotate-ccw.svg?raw';
import icon12 from 'lucide-static/icons/ruler.svg?raw';
import icon13 from 'lucide-static/icons/scan.svg?raw';
import icon14 from 'lucide-static/icons/scan-face.svg?raw';
import icon15 from 'lucide-static/icons/scan-line.svg?raw';
import icon16 from 'lucide-static/icons/settings-2.svg?raw';
import icon17 from 'lucide-static/icons/shield-check.svg?raw';
import icon18 from 'lucide-static/icons/sliders-horizontal.svg?raw';
import icon19 from 'lucide-static/icons/sparkles.svg?raw';
import icon20 from 'lucide-static/icons/wand-sparkles.svg?raw';
import icon21 from 'lucide-static/icons/x.svg?raw';
const ICONS: Record<string, string> = {'book-open':icon0, 'camera':icon1, 'chevron-down':icon2, 'circle-help':icon3, 'crop':icon4, 'download':icon5, 'droplet':icon6, 'earth':icon7, 'image-plus':icon8, 'maximize':icon9, 'panels-top-left':icon10, 'rotate-ccw':icon11, 'ruler':icon12, 'scan':icon13, 'scan-face':icon14, 'scan-line':icon15, 'settings-2':icon16, 'shield-check':icon17, 'sliders-horizontal':icon18, 'sparkles':icon19, 'wand-sparkles':icon20, 'x':icon21};
/** 将页面中的图标标记替换为随应用打包的矢量图标。 */
export function renderIcons(): void {
  for (const node of document.querySelectorAll<HTMLElement>('i[data-icon]')) {
    node.innerHTML = ICONS[node.dataset.icon ?? ''] ?? '';
    node.setAttribute('aria-hidden','true');
  }
}
