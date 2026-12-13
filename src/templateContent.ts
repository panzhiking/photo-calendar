import { SITE_YEAR } from './year'

export interface TemplateStory {
  samplePhoto: string
  en: { lead: string; sections: { h: string; p: string }[]; faq: { q: string; a: string }[] }
  zh: { lead: string; sections: { h: string; p: string }[]; faq: { q: string; a: string }[] }
}

// 每个模板页都有独立样张、独立说明、独立 H2 与 FAQ，避免被判为重复内容。
export const templateStories: Record<string, TemplateStory> = {
  warm: {
    samplePhoto: '/samples/family.jpg',
    en: {
      lead: `Warm Home is a cream-toned ${SITE_YEAR} photo calendar template built around family snapshots. A large photo sits above the dates on every page, with a soft serif month label and earthy clay accents. It is the easiest style to recommend when the photos are everyday moments — a birthday cake, a Sunday breakfast, a child asleep on the sofa — rather than carefully composed scenery. Because the background is warm rather than white, slightly yellowed or low-contrast old photos still look intentional. The layout leaves the dates uncluttered, so you can write a short caption underneath the image without crowding the grid. If you are making one calendar for grandparents, this is usually the style that gets the warmest reaction.`,
      sections: [
        { h: 'Best photo types', p: `Candid indoor shots, portraits and family gatherings suit this ${SITE_YEAR} template. Photos with a warm colour cast work especially well; very cool blue images can be switched to another style in one click.` },
        { h: 'Layout and printing', p: `Each page places the photo above a compact month grid. The design prints cleanly on A4 portrait, and the cream background hides minor printer colour shifts better than a pure white page.` },
        { h: 'Making it yours', p: `Add a one-line caption to each month — a name, a place, or a small joke the family will recognise. Stickers such as a heart or a cake mark special months without overwhelming the photo.` },
      ],
      faq: [
        { q: `Is this Warm Home template free for ${SITE_YEAR}?`, a: `Yes. Every template on this site is free, with no watermark and no sign-up required.` },
        { q: 'Can I change the photo after applying it?', a: `Yes. Apply the template, then replace any month's photo in the editor. Your captions stay in place.` },
      ],
    },
    zh: {
      lead: `「温暖的家」是一款奶油色调的 ${SITE_YEAR} 照片日历模板，专为家庭照片设计。每月的大图放在日期上方，搭配柔和的衬线字体和陶土色点缀。它最适合日常瞬间——生日蛋糕、周日早餐、在沙发上睡着的孩子——而不是刻意摆拍的风景。因为底色偏暖，略微发黄或对比度不高的老照片放进去也显得自然。日期区域保持干净，你可以在照片下写一句短标题，不会挤到日历格子。如果要给长辈做一本日历，这通常是最容易收到好评的样式。`,
      sections: [
        { h: '适合什么照片', p: `室内抓拍、人像和家庭聚会都很适合这款 ${SITE_YEAR} 模板。偏暖色调的照片效果尤其好；冷蓝色的照片可以一键换成别的样式。` },
        { h: '排版与打印', p: `每页照片在上方，日期在下方紧凑排列。A4 竖向打印效果干净，奶油底色比纯白更能遮盖打印机的轻微偏色。` },
        { h: '怎么改出自己的味道', p: `每个月写一句短标题——一个名字、一个地点，或家人看得懂的小玩笑。爱心、蛋糕这类贴纸可以标出特别的月份，又不会盖过照片。` },
      ],
      faq: [
        { q: `${SITE_YEAR} 的「温暖的家」模板免费吗？`, a: `免费。本站所有模板都不收费，无水印，也不需要注册。` },
        { q: '套用后还能换照片吗？', a: `可以。套用模板后在编辑器里替换任意月份的照片即可，你写的标题会保留。` },
      ],
    },
  },

  clean: {
    samplePhoto: '/samples/desk.jpg',
    en: {
      lead: `Clean White is a minimal ${SITE_YEAR} photo calendar template for people who want the dates to breathe. The page stays white, the photo sits beside the calendar rather than above it, and a single muted green accent keeps things readable. This style works best when your images are already strong — a sharp landscape, a clean desk, a quiet architectural detail — because nothing in the layout competes with them. It is also the safest choice for a work desk or a shared kitchen: the neutral palette fits almost any room and any colour photo. If you plan to print in black and white, this is the template that will still look deliberate rather than washed out.`,
      sections: [
        { h: 'When to choose it', p: `Pick Clean White for ${SITE_YEAR} if your photos are colourful or high-contrast. The white page acts as a frame, so the image stays the focus and the dates remain easy to scan from a distance.` },
        { h: 'Photo orientation', p: `The side-position layout favours portrait or square crops. A wide landscape photo still works — use the crop control to keep the main subject in frame.` },
        { h: 'Printing notes', p: `White backgrounds show every smudge, so handle the printed pages by the edges. Standard A4 paper is fine; a light matte stock gives the cleanest result.` },
      ],
      faq: [
        { q: `Does Clean White work for landscape photos in ${SITE_YEAR}?`, a: `Yes. The editor lets you switch the crop so a wide image still fits the side photo area.` },
        { q: 'Can I change the accent colour?', a: `You can switch to another template at any time; your photos and captions remain in place.` },
      ],
    },
    zh: {
      lead: `「纯净留白」是一款极简风格的 ${SITE_YEAR} 照片日历模板，适合希望日期区域清爽的人。页面保持纯白，照片放在日历旁边而不是上方，只用一点柔和的绿色做点缀。当照片本身足够出色——清晰的风景、干净的书桌、安静的建筑细节——这个样式最出彩，因为版式不会和照片抢注意力。它也是办公桌或共用厨房最稳妥的选择：中性配色几乎适配任何房间和任何彩色照片。如果你打算黑白打印，这款模板印出来依然克制耐看，不会发灰。`,
      sections: [
        { h: '什么时候选它', p: `如果 ${SITE_YEAR} 的照片颜色鲜艳或对比强烈，选「纯净留白」最合适。白页像画框一样衬托照片，日期也方便远距离扫读。` },
        { h: '照片方向', p: `侧边排版更适合竖幅或方形裁剪。横幅风景也可以用裁剪控件把主体留在画面里。` },
        { h: '打印提示', p: `白底容易显脏，拿打印页时捏边缘即可。普通 A4 纸就够，稍微带哑光的纸效果最干净。` },
      ],
      faq: [
        { q: `${SITE_YEAR} 的「纯净留白」适合横幅照片吗？`, a: `适合。编辑器里可以切换裁剪方式，让宽幅照片也能放进侧边的照片区域。` },
        { q: '可以换点缀颜色吗？', a: `可以随时切换其他模板，你的照片和标题都会保留。` },
      ],
    },
  },

  garden: {
    samplePhoto: '/samples/garden.jpg',
    en: {
      lead: `Garden is a nature-first ${SITE_YEAR} photo calendar template. The photo runs behind the whole page in a soft green wash, so the calendar feels like it is printed on top of a favourite landscape. It is a good match for botanical gardens, hiking trips, backyard flowers and anything shot outdoors in natural light. Because the date grid sits directly over the image, this template prefers photos with a calm area — sky, grass, or a blurred background — where dark text stays readable. Use it for a ${SITE_YEAR} calendar if you want each month to feel like a small window rather than a framed picture. It pairs naturally with the slow seasons: spring buds, summer greens, autumn leaves.`,
      sections: [
        { h: 'Choosing the photo', p: `For this ${SITE_YEAR} template, pick images with a quiet area behind the dates. A bright sky or soft grass keeps the numbers legible; a busy crowd will make the page hard to read.` },
        { h: 'Colour and mood', p: `Green tones are built into the design, so nature photos blend in instantly. If your image is mostly warm orange, try Warm Home instead.` },
        { h: 'Gift idea', p: `A Garden calendar makes a thoughtful gift for someone who loves plants. Add a short note per month — the name of a flower, a place, or a walking route.` },
      ],
      faq: [
        { q: `Will text be readable over the photo in ${SITE_YEAR}?`, a: `Yes, when the photo has a light or quiet area. The template adds enough contrast for the date grid in normal printing.` },
        { q: 'Can I use indoor photos?', a: `You can, but images with natural light and green or neutral tones fit this style best.` },
      ],
    },
    zh: {
      lead: `「花园」是一款以自然为主题的 ${SITE_YEAR} 照片日历模板。照片铺满整页作为背景，日历轻轻叠在其上，像印在一张喜欢的风景照上。它很适合植物园、徒步、院子里的花，以及任何自然光下拍的户外照片。因为日期直接压在图片上，这款模板更适合有"安静区域"的照片——天空、草地或虚化的背景——这样深色文字才清晰。如果你想让每个月份像一扇小窗，而不是一张装框的照片，就用它做 ${SITE_YEAR} 日历。它和四季的节奏特别合：春天的芽、夏天的绿、秋天的落叶。`,
      sections: [
        { h: '怎么挑照片', p: `这款 ${SITE_YEAR} 模板建议选日期背后比较干净的照片。明亮的天空或柔和的草地能让数字清晰；杂乱的人群会让整页难读。` },
        { h: '配色与氛围', p: `设计里本来就带绿色调，自然照片放进去立刻融合。如果照片偏暖橙色，可以改选「温暖的家」。` },
        { h: '送礼灵感', p: `「花园」日历很适合送给喜欢植物的人。每个月写一句短注——花名、地点，或一条散步路线。` },
      ],
      faq: [
        { q: `${SITE_YEAR} 版照片上的文字看得清吗？`, a: `看得清，前提是照片有明亮或安静的区域。正常打印时模板会保证日期网格的对比度。` },
        { q: '能用室内照片吗？', a: `可以，但自然光、绿色或中性色调的照片最贴合这个风格。` },
      ],
    },
  },

  blush: {
    samplePhoto: '/samples/puppy.jpg',
    en: {
      lead: `Soft Blush is a warm pink ${SITE_YEAR} photo calendar template for portraits, pets and celebrations. The blush background gives skin tones and fur a gentle lift, and the large top photo area gives faces room to breathe. It is a popular choice for a family calendar with children or a pet calendar where the subject is the star. The serif month label adds a slightly personal, handwritten feeling without becoming decorative. Because the palette is soft, this template flatters casual phone photos — you do not need studio lighting or careful colour grading. If your ${SITE_YEAR} calendar is meant to feel affectionate rather than formal, Soft Blush is the shortest route there.`,
      sections: [
        { h: 'Best subjects', p: `Portraits, puppies, kittens and birthday photos suit this ${SITE_YEAR} style. The pink base warms cool-toned images and softens harsh flash photography.` },
        { h: 'Layout details', p: `A generous photo sits above the dates, with the caption line beneath. Leave a little space around the face when you crop — the top area is wider than it is tall.` },
        { h: 'Sticker ideas', p: `Use a heart in February, a cake for birthdays and a flower in spring. Keep to one sticker per month so the photo stays the focus.` },
      ],
      faq: [
        { q: `Is Soft Blush suitable for pet photos in ${SITE_YEAR}?`, a: `Yes. It is one of the most popular styles for pet calendars because warm tones flatter fur and faces.` },
        { q: 'Can I use black and white photos?', a: `You can, though the pink background will tint them slightly. Clean White is a better fit for monochrome images.` },
      ],
    },
    zh: {
      lead: `「柔粉」是一款暖粉色调的 ${SITE_YEAR} 照片日历模板，适合人像、宠物和庆祝类照片。柔粉底色会让人像肤色和动物毛发显得温和，上方的大照片区域给面部留足空间。家里有孩子的照片日历，或以宠物为主角的日历，选它都很讨喜。衬线月份的标题带一点手写的亲切感，但不过分花哨。因为配色柔和，即使是用手机随手拍的照片也很上镜，不需要专业打光或精细调色。如果你的 ${SITE_YEAR} 日历想传达温暖而不是正式感，「柔粉」是最快达到效果的选择。`,
      sections: [
        { h: '适合什么主角', p: `人像、小狗小猫和生日照片都很适合这款 ${SITE_YEAR} 样式。粉色底能暖化偏冷的照片，也能柔化闪光灯的生硬感。` },
        { h: '版式细节', p: `大照片在上方，标题在照片下方。裁剪时给脸部留点空间——上方区域偏宽，不是正方形。` },
        { h: '贴纸建议', p: `二月用爱心、生日用蛋糕、春天用小花。每个月一个贴纸就够了，别盖过照片。` },
      ],
      faq: [
        { q: `${SITE_YEAR} 的「柔粉」适合宠物照片吗？`, a: `很适合。它是宠物日历里最受欢迎的样式之一，暖色调能让毛发和表情更好看。` },
        { q: '能用黑白照片吗？', a: `可以，但粉色底会让照片略带色调。黑白照片更推荐「纯净留白」。` },
      ],
    },
  },

  vintage: {
    samplePhoto: '/samples/coffee.jpg',
    en: {
      lead: `Vintage Paper is an aged-paper ${SITE_YEAR} photo calendar template with the photo placed at the bottom of each page. Warm beige tones and brown accents give it the feeling of an old scrapbook, which makes it a natural fit for family archives, nostalgic travel pictures and photos that already look a little faded. The bottom photo position leaves the top of the page open for a large month label, so the calendar reads clearly even from across a room. This is a good choice if your ${SITE_YEAR} calendar is a gift for someone who prefers classic design over bright modern colour. It also hides minor paper and print imperfections well, which is useful for home printing.`,
      sections: [
        { h: 'Old photos, new life', p: `Scanned family photos fit this ${SITE_YEAR} template naturally. Slightly yellowed prints look intentional here rather than damaged, so there is no need to over-restore them.` },
        { h: 'Layout at a glance', p: `The month label sits large at the top, the date grid in the middle, and the photo along the bottom edge. A short caption fits neatly beside the image.` },
        { h: 'Printing tips', p: `Matte or slightly textured paper enhances the paper effect. Avoid glossy stock, which fights the aged look.` },
      ],
      faq: [
        { q: `Does Vintage Paper work for modern photos in ${SITE_YEAR}?`, a: `Yes. The warm tones soften bright modern colours, so a mix of old and new images still feels consistent.` },
        { q: 'Can I scan old prints?', a: `Yes. Scan at 300 dpi or above for a sharp result; phone photos of prints also work if the lighting is even.` },
      ],
    },
    zh: {
      lead: `「复古纸张」是一款做旧纸感的 ${SITE_YEAR} 照片日历模板，照片放在每页下方。暖米色底和棕色点缀让它像一本老相册，特别适合家庭老照片、怀旧旅行照，以及本来就有点褪色的图片。照片下置让页面上方留出大号月份标题，即使隔着房间也能看清日期。如果你的 ${SITE_YEAR} 日历要送给偏爱经典风格、不喜欢鲜艳现代色的人，选它很合适。它还能很好地掩盖纸张和打印的小瑕疵，家用打印机也能出效果。`,
      sections: [
        { h: '让老照片焕发新生', p: `扫描的家庭照片和这款 ${SITE_YEAR} 模板气质天然契合。微微发黄的旧照在这里显得有意境，不需要过度修复。` },
        { h: '版式一览', p: `大号月份在上方，日期在中间，照片沿页面底边铺开。短标题可以放在照片旁边，位置刚好。` },
        { h: '打印建议', p: `哑光或带轻微纹理的纸最能强化纸感。别用亮面纸，会和做旧效果冲突。` },
      ],
      faq: [
        { q: `${SITE_YEAR} 的「复古纸张」适合现代照片吗？`, a: `适合。暖色调会柔化鲜艳的现代色彩，新旧照片混搭也显得统一。` },
        { q: '可以扫描老照片吗？', a: `可以。建议 300 dpi 以上扫描更清晰；光线均匀时，用手机翻拍老照片也可以。` },
      ],
    },
  },

  night: {
    samplePhoto: '/samples/snow.jpg',
    en: {
      lead: `Quiet Night is a cool blue-grey ${SITE_YEAR} photo calendar template with the photo beside the dates. It is designed for evening shots, city lights, winter scenes and quieter moods — the images that do not fit a bright, cheerful layout. The side photo position keeps the calendar grid clear and gives the picture its own vertical space, while the muted blue accent makes the whole page feel calm. This template suits a ${SITE_YEAR} calendar for someone with a minimalist home or a desk where a busy, colourful calendar would feel out of place. It is also a practical choice for office use: professional without looking generic, and readable at a glance.`,
      sections: [
        { h: 'When it fits best', p: `Choose Quiet Night for ${SITE_YEAR} if your photos are taken at dusk, in winter, or under artificial light. Blue and grey tones blend straight into the design.` },
        { h: 'Composition', p: `The vertical photo area favours tall crops. For a wide night skyline, use the crop control and keep the brightest light away from the edge.` },
        { h: 'A calm gift', p: `Pair this template with a short, understated caption each month — a place name, a weather note, or a single word that sums up the mood.` },
      ],
      faq: [
        { q: `Is Quiet Night good for an office ${SITE_YEAR} calendar?`, a: `Yes. The restrained blue-grey palette looks professional and the dates are easy to read at a glance.` },
        { q: 'Can I use daytime photos?', a: `You can, but overcast or cool-toned images fit better than bright sunny shots.` },
      ],
    },
    zh: {
      lead: `「静夜」是一款冷蓝灰色的 ${SITE_YEAR} 照片日历模板，照片放在日期旁边。它专为傍晚照片、城市灯光、雪景和安静氛围设计——那些不适合放进鲜艳热闹版式的图片。侧边照片让日期网格保持清爽，也给照片留出独立的竖向空间；低饱和的蓝色点缀让整页显得平和。如果你的 ${SITE_YEAR} 日历要送给家里风格极简的人，或放在办公桌上，这个模板很合适：专业但不呆板，扫一眼就能看清日期。`,
      sections: [
        { h: '什么时候最合适', p: `如果 ${SITE_YEAR} 的照片拍于黄昏、冬天或灯光下，选「静夜」最合适。蓝色和灰色调能直接融进设计里。` },
        { h: '构图提示', p: `竖向照片区域更适合竖幅裁剪。宽幅夜景可以用裁剪控件调整，把最亮的光源避开边缘。` },
      ],
      faq: [
        { q: `${SITE_YEAR} 的「静夜」适合办公室日历吗？`, a: `适合。低饱和蓝灰色显得专业，日期也方便一眼看清。` },
        { q: '能用白天拍的照片吗？', a: `可以，但阴天或偏冷色调的照片比阳光强烈的照片更贴合。` },
      ],
    },
  },
}

export const getStory = (id: string): TemplateStory => templateStories[id] ?? templateStories.warm
