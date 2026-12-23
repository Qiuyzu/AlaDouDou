# 数据编辑指南

## Catalogue

`catalog/places.json` 是地点主文件。下面是字段示意，不是要额外加入的地点：

```json
{
  "id": 123,
  "name": {"en": "Example", "zh": "示例"},
  "districtId": "xuhui",
  "categoryId": "city-walk",
  "description": "A short visitor tip.",
  "location": {"latitude": 31.2, "longitude": 121.4},
  "art": {"sheet": "land", "cell": 0, "subject": "Building", "reference": "Source URL", "review": "pending"}
}
```

保留现有 artwork/provenance 字段格式。地点 `id` 不随排序变化，不能重复或重用；类别 ID 来自 `categories.json`，地区来自 `districts.json`，图集 ID/格数来自 `artwork.json`。`art.cell` 从 0 开始；不能将同一 atlas cell 随意分配给不同真实地标。

District `bounds` 保存 south/west/north/east；沿用 V4 ring 的 bounds，只用于视野定位，非新测绘的行政边界。16 区名称可参照 [Shanghai administrative districts](https://english.shanghai.gov.cn/en-AdministrativeDistricts/index.html)。

## 统一建筑 / 河流源

手工维护 `geography/shanghai.json`，约 83 MB；`geography/schema.json` 描述字段。源文件位于 public 外，网页不下载它。

| 字段 | 含义 |
| --- | --- |
| metadata | schemaVersion、WGS84、来源、日期、licence、checksum、runtimeCellSize |
| buildings | 建筑 polygons |
| waterAreas | 水面 polygons |
| waterways | 河道/运河/溪流等 lines |
| id | 稳定的本地 feature ID，不是原始 OSM object ID |
| exteriorRing | polygon 外边界，首尾坐标相同 |
| interiorRings | courtyard / 岛屿等 holes，不能删除来填满轮廓 |
| points | 河道 line 的坐标序列 |
| latitude / longitude | 具名 WGS84 decimal degrees，经纬度不会混淆 |

每个点使用 `{"latitude":31.2,"longitude":121.4}`。源数据坐标沿用已有精度；插画高度、颜色和树木不是测量属性。metadata.importedCounts 是导入快照记录，不用于限制以后增删 feature。

```mermaid
flowchart TD
  Source[统一 readable shanghai.json] --> Validate[字段 / ID / rings 校验]
  Validate --> Compile[npm run data:build]
  Compile --> Manifest[manifest.json: bounds + counts + hashes]
  Compile --> Chunks[content-hashed compact chunks]
  Manifest --> View[map 视野选择]
  View -->|按需加载| Chunks
```

修改后运行 `npm run data:build`、`npm run data:check` 和 `npm test`。生成目录 `public/data/geography/` 不提交 Git，dev/build 会自动恢复。小文件采用紧凑 numeric `[latitude,longitude]`，字段 building/water/river 和对齐 holes 数组；这是 runtime 编码，不是手工编辑格式。合成一个巨大的 runtime 文件会增加首次下载/解析量，所以保留自动分块。

原始 V4 baseline 移至 `baseline/map-v4.json`，bytes 不变，仍含旧 compact road/label/layer 数据；本次合并针对后续补充的建筑和水系。不要手工美化/重排 baseline；未来道路 schema 迁移应单独审核。

## Guest 与未来 backend

公开 catalogue、公共地理资源与私人 guest 数据分开。Guest 数据目前在 browser localStorage，不在项目文件夹。`src/storage/guest.ts` 保留旧 key/schema 兼容；`exportGuestState` 是 transport adapter，尚无上传或用户绑定 UI。

`npm run data:export` 生成 `exports/catalogue-backend.json`，含具名 table rows、稳定 `place-N` ID 和 legacy_id；只导出公开内容。该文件是导入准备，未连接任何服务。未来 PostgreSQL 使用关联表及 RLS，详见 [DATABASE](../docs/architecture/DATABASE.md)。

原始 PNG 位于 `artwork/original/`，压缩运行素材位于 `public/art/`。不要删掉 baseline 素材来缩减网页 payload；移出 public 已避免它们被复制到 dist。
