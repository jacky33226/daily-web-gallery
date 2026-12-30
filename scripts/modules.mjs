// One module per feature. The Chinese name is also its stable filter key.
// Columns: English, Japanese, then optional alternative search terms.
const names = new Map(
  Object.entries({
    購物車: [
      'Shopping cart',
      'ショッピングカート',
      '購物袋',
      '購物籃',
      '购物车',
      'shopping bag',
      'basket',
      '注文リスト',
    ],
    會員管理: ['Member management', '会員管理', '會員系統', 'membership', '会员管理'],
    商品搜尋: ['Product search', '商品検索', '商品篩選', 'gear search'],
    商品收藏: ['Favorites', 'お気に入り', '收藏清單', '願望清單', 'wishlist', 'favourites'],
    行前清單: ['Packing list', '持ち物リスト', '打包清單', '裝備清單', '重量試算'],
    運費試算: ['Shipping calculator', '送料計算', '運費計算', '自取', '宅配'],
    模擬結帳: ['Demo checkout', '会計デモ', '模擬付款', '模拟结账', '決済デモ', '購入体験'],
    訂單紀錄: ['Order history', '注文履歴', '訂單查詢', '歷史訂單', '訂單記錄'],
    訂單管理: ['Order management', '注文管理', '訂單狀態', '接單', '取消訂單'],
    掃碼點餐: ['QR ordering', 'QR注文', 'QR Code', 'QR點餐', '桌號管理', '桌碼', '掃碼', '點餐系統'],
    餐點客製: ['Menu options', '料理のカスタマイズ', '客製化餐點', '加點', '加料'],
    供應管理: ['Menu availability', '売り切れ管理', '售完管理', '供應狀態', '停售'],
    廚房看板: ['Kitchen display', 'キッチン画面', '出餐管理', 'KDS', 'kitchen board'],
    商品管理: ['Product management', '商品管理', '品項管理', '商品建檔'],
    庫存管理: ['Inventory management', '在庫管理', '庫存總覽', '库存管理', 'stock control'],
    條碼掃描: [
      'Barcode scanning',
      'バーコード読取',
      '掃描條碼',
      '掃碼',
      '條碼掃描器',
      'EAN-13',
      'barcode scanner',
    ],
    進出貨: ['Stock movements', '入出庫', '入庫', '出庫', '進貨', '出貨', '補貨', '進銷存'],
    庫存警示: ['Low stock alerts', '在庫アラート', '缺貨提醒', '低庫存', '安全庫存', '補貨提醒'],
    報表分析: ['Analytics', 'レポート分析', '數據分析', '統計圖表', '報表管理', 'reports', 'dashboard'],
    'CSV 匯出': ['CSV export', 'CSV出力', '匯出CSV', '匯出報表', '報表匯出', 'CSV導出', 'CSVエクスポート'],
    客戶管理: [
      'Customer management',
      '顧客管理',
      '客戶資料',
      '客户管理',
      '聯絡人管理',
      'CRM',
      'contact management',
    ],
    商機看板: ['Sales pipeline', '商談ボード', '商機管理', '業務看板', '銷售漏斗', '拖曳看板', 'kanban'],
    跟進提醒: [
      'Follow-up reminders',
      'フォロー通知',
      '任務管理',
      '待辦事項',
      '跟進任務',
      '任務提醒',
      'task management',
    ],
    報價管理: ['Quote management', '見積管理', '報價單', '報價單列印', '報價管理系統', 'quotation', '見積書'],
    成交分析: ['Sales analytics', '成約分析', '成交率', '業績統計', 'win rate'],
    '列印 / PDF': ['Print / PDF', '印刷 / PDF', 'PDF匯出', '匯出PDF', '打印'],
    線上預約: ['Online booking', 'ネット予約', '預約系統', 'appointment', '予約受付'],
    排班管理: ['Staff scheduling', 'シフト管理', '班表', '排班系統', 'shift planning'],
    預約管理: ['Booking management', '予約管理', '改期', '取消預約', '更改預約', 'reschedule'],
    時段檢查: ['Availability check', '空き枠検索', '衝突檢查', '時段選擇', '空檔', 'time slots'],
    行事曆匯出: ['Calendar export', 'カレンダー出力', 'ICS', 'iCalendar'],
    'STL 載入': ['STL import', 'STL読込', '檔案匯入', '模型載入'],
    '3D 預覽': ['3D viewer', '3Dプレビュー', '3D 模型', '模型預覽', '3D preview'],
    材質選擇: ['Material selection', '素材選択', '材料選擇', '耗材'],
    即時估價: ['Instant estimate', '自動見積', '估價計算', '線上估價', '自動報價', 'price calculator'],
    報價單匯出: ['Quote export', '見積書出力', '報價匯出', '估價單'],
  }),
)

export function moduleFields(modules) {
  if (!modules?.length) return {}
  const labels = new Map()
  for (const spec of modules) {
    const [key, ...custom] = spec.split('|').map((x) => x.trim())
    if (!key || labels.has(key)) continue
    const [en, ja, ...aliases] = names.get(key) ?? custom
    labels.set(key, [key, en || key, ja || key, ...aliases])
  }
  const rows = [...labels.values()]
  return {
    tags: [0, 1, 2].map((language) => rows.map((row) => row[language])),
    aliases: [...new Set(rows.flatMap((row) => row.slice(3)))],
  }
}
