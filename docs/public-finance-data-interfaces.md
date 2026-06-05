# 公开前端金融数据接口整理

> 这些接口来自公开网页前端调用链，可以称为“公开前端接口 / 未公开文档接口”。它们不是官方开放 API，也不是私有内网接口。可用性、字段、限流和返回格式都可能变化；正式使用前需要逐条复测，并设计重试、降级和备用源。

## 总体结论

- 东财 `push2` / `push2delay` / `push2his`：适合行情、板块、K 线、分时、资金流。
- 东财 `datacenter-web`：适合报表型数据，核心是整理 `reportName -> URL 模板 -> 排序字段 -> 日期字段 -> 关键字段解释`。
- 东财 `np-*`：适合新闻、公告等内容流。
- 腾讯 `qt.gtimg.cn` / `web.ifzq.gtimg.cn`：适合做指数行情、K 线和分时的备用校验源。
- 实用组合：东财拿板块、涨跌家数、概念排行、资金流和报表；腾讯做指数行情、分时和 K 线降级校验。

## 东财行情与板块

| 类别 | 接口 | 主要能力 | 备注 |
| --- | --- | --- | --- |
| 指数/股票批量行情 | `https://push2delay.eastmoney.com/api/qt/ulist.np/get` | 最新价、涨跌幅、成交额、上涨/下跌/平盘家数、行情日期 `f297` | 例：上证指数、深成指批量行情 |
| 板块/概念排行 | `https://push2delay.eastmoney.com/api/qt/clist/get` | 行业板块、概念板块涨跌幅、成交额、板块内涨跌家数 | `fs=m:90+t:2` 为行业，`fs=m:90+t:3` 为概念 |
| 个股快照 | `https://push2delay.eastmoney.com/api/qt/stock/get` | 现价、开高低收、成交额、总市值、流通市值、换手、涨跌幅 | 例：贵州茅台快照 |
| 历史 K 线 | `https://push2his.eastmoney.com/api/qt/stock/kline/get` | 日 K、周 K、月 K、复权数据、成交量、成交额、振幅、涨跌幅 | 例：上证指数日 K |
| 日内分时 | `https://push2his.eastmoney.com/api/qt/stock/trends2/get` | 逐分钟价格、成交量、成交额、均价 | 例：上证指数分时 |

## 东财资金流

| 类别 | 接口 | 主要能力 | 备注 |
| --- | --- | --- | --- |
| 个股/指数分钟资金流 | `https://push2.eastmoney.com/api/qt/stock/fflow/kline/get` | 分钟级资金流 | 页面 JS 中确认 |
| 个股日资金流 | `https://push2.eastmoney.com/api/qt/stock/fflow/daykline/get` | 主力净流入、超大单/大单/中单/小单、净占比 | 例：贵州茅台日资金流 |
| 全市场资金流排行 | `https://push2.eastmoney.com/api/qt/clist/get?fid=f62` | 全市场主力净流入排行 | `fid=f62` 常用于按主力净流入排序 |

## 东财搜索、新闻与公告

| 类别 | 接口 | 主要能力 | 备注 |
| --- | --- | --- | --- |
| 股票搜索/代码映射 | `https://searchapi.eastmoney.com/api/suggest/get` | 将“茅台”等关键词映射成代码、市场、证券类型、拼音等 | 适合做输入标准化 |
| 新闻列表 | `https://np-listapi.eastmoney.com/comm/web/getNewsByColumns` | 标题、摘要、来源、发布时间、文章 URL | 用于财经新闻列表 |
| 公告 | `https://np-anotice-stock.eastmoney.com/api/security/ann` | 最新公告、调研活动、公告标题、股票代码、公告时间、`art_code` | 例：最新公告 |

## 东财数据中心报表

通用入口：

```text
https://datacenter-web.eastmoney.com/api/data/v1/get
```

核心参数通常包括 `reportName`、`columns`、`filter`、`sortColumns`、`sortTypes`、`pageNumber`、`pageSize`、`source=WEB`、`client=WEB`。字段、排序字段和过滤条件经常要从页面 JS 里反推。

| 类别 | reportName | 主要能力 | 备注 |
| --- | --- | --- | --- |
| 旧版龙虎榜明细 | `RPT_DAILYBILLBOARD_DETAILS` | 上榜原因、买入额、卖出额、净额、席位数 | 旧表 |
| 新版龙虎榜明细 | `RPT_DAILYBILLBOARD_DETAILSNEW` | 新版龙虎榜明细 | 建议优先整理字段 |
| 营业部交易详情 | `RPT_OPERATEDEPT_TRADE_DETAILSNEW` | 营业部交易明细 | 新版龙虎榜配套 |
| 龙虎榜后续表现 | `RPT_TRADE_BACK_PROFILE` | 上榜后表现画像 | 用于复盘统计 |
| 个股上榜统计 | `RPT_BILLBOARD_STATISTICS` | 个股龙虎榜统计 | 报表型 |
| 财报/业绩快照 | `RPT_LICO_FN_CPD` | EPS、营收、归母净利、ROE、毛利率、同比/环比、公告日期 | 例：财报披露表 |
| 新股申购 | `RPTA_APP_IPOAPPLY` | 新股申购信息 | 已在财经日历原型中使用 |
| 北交所发行 | `RPT_NEEQ_ISSUEINFO_LIST` | 北交所发行信息 | 新股体系 |
| 可转债列表 | `RPT_BOND_CB_LIST` | 可转债申购/列表 | 已在财经日历原型中使用 |
| REITs 申购 | `RPT_CUSTOM_REITS_APPLY_LIST_MARKET` | REITs 申购 | 空查会报行情参数错误，需要按页面参数走 |
| 新版机构调研 | `RPT_ORG_SURVEYNEW` | 调研日期、接待方式、接待对象、地点、公司、公告日期 | 建议优先 |
| 旧版机构调研 | `RPT_ORG_SURVEY` | 机构调研旧表 | 备用 |
| 最新股东户数 | `RPT_HOLDERNUMLATEST` | 股东户数、较上期变化、户均持股、市值、公告日期 | 最新口径 |
| 股东户数按日期 | `RPT_HOLDERNUM_DATE` | 按日期查询股东户数 | 日期维度 |
| 股东户数明细 | `RPT_HOLDERNUM_DET` | 股东户数明细 | 明细表 |
| 融资融券个股明细 | `RPTA_WEB_RZRQ_GGMX` | 融资融券个股明细 | 页面里常见小写排序字段 |
| 融资融券两市历史 | `RPTA_WEB_RZRQ_LSSH` | 两市融资融券历史 | 常需日期 filter |
| 融资融券历史汇总 | `RPTA_RZRQ_LSHJ` | 融资融券汇总 | 报表型 |
| 板块融资融券明细 | `RPTA_WEB_BKJYMXN` / `RPTA_WEB_BKQJYMXN` | 板块融资融券交易明细 | 字段较别扭 |
| 北向持股排行 | `RPT_MUTUAL_STOCK_NORTHSTA` | 北向持股排行 | 沪深港通体系 |
| 北向持股变化排行 | `RPT_MUTUAL_STOCK_HOLDRANKNETF` | 持股变化排行 | 沪深港通体系 |
| 沪深港通额度 | `RPT_MUTUAL_QUOTA` | 额度数据 | 沪深港通体系 |
| 沪深港通交易日 | `RPT_MUTUAL_TRADEDATE` | 交易日 | 沪深港通体系 |
| 北向净买入 | `RPT_NORTH_NETBUY` | 北向净买入 | 沪深港通体系 |
| 北向累计净买入 | `RPT_NORTH_ACCUM_NETBUY` | 北向累计净买入 | 沪深港通体系 |

## 东财沪深港通行情侧

| 类别 | 接口 | 主要能力 | 备注 |
| --- | --- | --- | --- |
| 沪深港通实时净买入 | `https://push2.eastmoney.com/api/qt/kamt/get` | 北向/南向实时净买入 | 偶发空响应，需要降级和重试 |
| 沪深港通历史资金 | `https://push2.eastmoney.com/api/qt/kamt.kline/get` | K 线式历史资金数据 | 适合趋势展示 |
| 北向/南向分钟资金 | `https://push2.eastmoney.com/api/qt/kamt.rtmin/get` | 分钟级资金数据 | 适合盘中追踪 |

## 腾讯行情备用源

| 类别 | 接口 | 主要能力 | 备注 |
| --- | --- | --- | --- |
| 简版行情 | `https://qt.gtimg.cn/q=s_sh000001,s_sz399001` | 最新价、涨跌额、涨跌幅、成交量、成交额 | 适合指数行情快速兜底 |
| 完整版行情 | `https://qt.gtimg.cn/q=sh000001,sz399001` | 开高低收、昨收、成交量、成交额、时间戳、振幅等 | 字段多，但需要位置映射 |
| 复权/历史 K 线 | `https://web.ifzq.gtimg.cn/appstock/app/fqkline/get` | 日 K、复权 K 线、实时 quote | 适合与东财 K 线交叉校验 |
| 分时线 | `https://web.ifzq.gtimg.cn/appstock/app/minute/query` | 当天逐分钟价格、成交量、成交额 | 适合东财分时降级 |

腾讯字段常用波浪线分隔，部分中文字段要注意编码和字段位置映射。

## 使用建议

1. 优先把接口分成“行情实时类”和“报表数据类”。行情类做短缓存和重试；报表类做字段映射和分页。
2. 东财 `push2` 有时会 502 或限流，收盘后 `push2delay` 反而更稳。生产逻辑里建议先请求主源，失败后切腾讯或延迟源。
3. `datacenter-web` 的重点不是入口 URL，而是每个 `reportName` 的字段、筛选条件、排序字段和日期字段。下一步应整理专项映射表。
4. 不要把这些接口当作稳定官方 API。用于内容生产或产品原型可以，但要在输出里保留来源口径和“公开页面数据”说明。
5. 涉及用户对客输出时，行情数值要做来源核验；如果接口返回为空、字段异常或多源冲突，降低结论强度。

## 下一步映射表模板

| 模块 | reportName / endpoint | URL 模板 | 必填参数 | 日期字段 | 排序字段 | 关键字段 | 状态 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 新股申购 | `RPTA_APP_IPOAPPLY` | `datacenter-web` | `filter`、`columns`、分页 | `APPLY_DATE` | `APPLY_DATE` | 代码、名称、申购日、发行价 | 已在原型使用 |
| 可转债 | `RPT_BOND_CB_LIST` | `datacenter-web` | `filter`、`columns`、分页 | `PUBLIC_START_DATE` | `PUBLIC_START_DATE,SECURITY_CODE` | 代码、简称、申购日 | 已在原型使用 |
| 新版龙虎榜 | `RPT_DAILYBILLBOARD_DETAILSNEW` | `datacenter-web` | 待补 | 待补 | 待补 | 上榜原因、买卖额、净额 | 待复测 |
| 机构调研 | `RPT_ORG_SURVEYNEW` | `datacenter-web` | 待补 | 待补 | 待补 | 调研日期、接待方式、公司 | 待复测 |
| 股东户数 | `RPT_HOLDERNUMLATEST` | `datacenter-web` | 待补 | 待补 | 待补 | 户数、变化、户均持股、市值 | 待复测 |
| 融资融券 | `RPTA_WEB_RZRQ_GGMX` | `datacenter-web` | 待补 | `DATE` 可能需大写 | `rzjme` 等小写字段 | 融资余额、融券余额、净买入 | 待复测 |
| 北向资金 | `RPT_NORTH_NETBUY` / `kamt*` | `datacenter-web` / `push2` | 待补 | 待补 | 待补 | 净买入、累计净买入、分钟资金 | 待复测 |
