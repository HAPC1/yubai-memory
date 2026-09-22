import pandas as pd
import numpy as np

# ============================================================
# 社媒数据万能清洗脚本（抖音/小红书 CSV/Excel 通用）
# 功能：自动识别日期列 → 数值列清洗 → 删空值 → 去重 → 重置索引
# ============================================================

# ============================================================
# 1. 读取数据 —— 改这里的文件路径就行
# ============================================================
# Excel 用这个：
file_path = r"你的文件路径.xlsx"
df = pd.read_excel(file_path)

# CSV 用这个（把上面两行注释掉，解开下面的）：
# file_path = r"你的文件路径.csv"
# df = pd.read_csv(file_path)

print(f"原始数据: {df.shape[0]} 行, {df.shape[1]} 列")

# ============================================================
# 2. 自动识别并统一日期格式
# ============================================================
# 策略：列名里带"时间/日期/date/time/发布/更新/创建"的都转成 datetime
date_keywords = ["时间", "日期", "date", "time", "发布", "更新", "创建", "publish"]

for col in df.columns:
    if any(kw in col.lower() for kw in date_keywords):
        df[col] = pd.to_datetime(df[col], errors="coerce")
        print(f"已转换日期列: {col}")

# ============================================================
# 3. 数值列清洗
# ============================================================
# 策略：列名里带"量/数/次/赞/评/收藏/分享/观看/播放/粉丝"的，确保是数值类型
num_keywords = [
    "量", "数", "次", "赞", "评", "收藏", "分享",
    "观看", "播放", "粉丝", "like", "comment", "share", "view"
]

for col in df.columns:
    # 已经是数值类型的跳过
    if df[col].dtype in ["int64", "float64", "int32", "float32"]:
        continue
    if any(kw in col.lower() for kw in num_keywords):
        # 去掉逗号、万/ w 单位、空格，再转数值
        df[col] = (
            df[col]
            .astype(str)
            .str.replace(",", "", regex=False)
            .str.replace("w", "0000", case=False, regex=False)
            .str.replace("万", "0000", regex=False)
            .str.strip()
        )
        df[col] = pd.to_numeric(df[col], errors="coerce")
        print(f"已转换数值列: {col}")

# ============================================================
# 4. 删除空值行
# ============================================================
# 4.1 先删整行都是空的（Excel 隐形空行）
df = df.dropna(how="all")

# 4.2 关键内容列不能有空 —— 标题/发布时间/点赞数，有空说明这条数据坏了
# 你可以根据实际情况增删这个列表
critical_cols = ["笔记标题", "标题", "发布时间", "点赞量", "点赞数"]
critical_cols = [c for c in critical_cols if c in df.columns]

before = len(df)
df = df.dropna(subset=critical_cols)
print(f"删除关键列空值: {before - len(df)} 行")

# ============================================================
# 5. 去重
# ============================================================
# 优先按 ID 去重，没有 ID 就按标题+发布时间
if "笔记ID" in df.columns:
    before = len(df)
    df = df.drop_duplicates(subset=["笔记ID"], keep="last")
    print(f"按笔记ID去重: {before - len(df)} 行")
elif "标题" in df.columns and "发布时间" in df.columns:
    before = len(df)
    df = df.drop_duplicates(subset=["标题", "发布时间"], keep="last")
    print(f"按标题+发布时间去重: {before - len(df)} 行")

# ============================================================
# 6. 重置索引
# ============================================================
df = df.reset_index(drop=True)

# ============================================================
# 7. 打印清洗结果
# ============================================================
print(f"\n{'='*50}")
print(f"清洗完成: {df.shape[0]} 行, {df.shape[1]} 列")

# 如果有发布时间列，打印时间范围
if "发布时间" in df.columns:
    print(f"时间范围: {df['发布时间'].min()} ~ {df['发布时间'].max()}")

print(f"\n各列空值数:")
print(df.isnull().sum())
print(f"\n前5行预览:")
print(df.head())

# ============================================================
# 8. 保存结果 —— 需要的话解开注释
# ============================================================
# df.to_excel("清洗后数据.xlsx", index=False)
# df.to_csv("清洗后数据.csv", index=False, encoding="utf-8-sig")
