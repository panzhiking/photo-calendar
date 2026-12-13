// 云服务客户端配置。
// 这三个值来自 WorkBuddy 云服务「开通」时返回的 publicConfig，是唯一可以放进前端代码的公开配置：
// publishableKey 只标识是哪个应用，本身不带任何权限，真正的权限由服务端按 Origin 和登录态判断。
// 不要手改、不要从别处推导；环境变了就重新开通一次再替换这里。
export const CLOUD_PUBLIC_CONFIG = {
  endpoint: 'https://photo-calendar-82206.app.workbuddy.host',
  oauthRelayBaseUrl: 'https://www.workbuddy.cn/v2/as/genie-baas/oauth',
  publishableKey: 'wbpk_bK3zAu9A2LdGVtMQOpVp5C_4L55McO1WCPelAmX7X3zGVrAW9B2T0di',
} as const

// 动态 import：做日历的人根本不会下载这个 SDK，预渲染（Node 环境）也不会碰到浏览器全局。
let clientPromise: Promise<unknown> | null = null

async function createClient() {
  const { createWorkBuddyCloud } = await import('@tencent-ai/workbuddy-cloud-sdk')
  return createWorkBuddyCloud({
    endpoint: CLOUD_PUBLIC_CONFIG.endpoint,
    oauthRelayBaseUrl: CLOUD_PUBLIC_CONFIG.oauthRelayBaseUrl,
    publishableKey: CLOUD_PUBLIC_CONFIG.publishableKey,
  })
}

/** 全站只初始化一次，数据库 / 存储 / 登录共用同一个客户端。 */
export function getCloud(): Promise<any> {
  if (!clientPromise) clientPromise = createClient()
  return clientPromise
}
