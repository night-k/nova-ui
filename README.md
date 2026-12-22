# Nova UI

**一套3D后台组件库** · [Elliott (@night-k)](https://github.com/night-k)

[体验工作台](https://night-k.github.io/nova-ui/) · [浏览组件与代码](https://night-k.github.io/nova-ui/nova/) · [操作课程表格](https://night-k.github.io/nova-ui/nova/courses.html)

[![教务工作台，包含教学概览、待办审批与审批进度](assets/workbench.png)](https://night-k.github.io/nova-ui/)

## 我为什么做 Nova UI

做一套好看的3D模版.

## 值得试的三个细节

| 场景 | 试一试 | 设计选择 |
| --- | --- | --- |
| [审批流](https://night-k.github.io/nova-ui/nova/?motion=enhanced#flow) | 点击「重播」，再切换「重新提交」和「已撤回」 | 连线走到哪一步，勾标就在哪里出现。当前节点用主题色标出，关闭动效后仍能分辨状态。 |
| [批量导入](https://night-k.github.io/nova-ui/nova/#importer) | 点击「试用含错误的示例」，筛选两条错误 | 重复代码指出原行号，错误学时直接标在单元格上。确认前能看到将导入和跳过的行数。 |
| [人员分配](https://night-k.github.io/nova-ui/nova/#transfer) | 勾选一位老师，再搜索另一所学院 | 全选只作用于当前结果，筛选外的勾选会单独计数。移动后可以撤销。 |

## 从组件到页面

| [组件文档](https://night-k.github.io/nova-ui/nova/) | [课程管理](https://night-k.github.io/nova-ui/nova/courses.html) |
| --- | --- |
| [![Nova UI 组件文档](assets/library.png)](https://night-k.github.io/nova-ui/nova/) | [![课程管理数据表格](assets/courses.png)](https://night-k.github.io/nova-ui/nova/courses.html) |
| 46 个示例专题、58 个 SVG 图标、4 套配色。按 `⌘ K` 或 `Ctrl K` 搜索组件，展开「查看代码」可复制示例。 | 按课程、学院和状态筛选，调整列宽与密度，体验导入、编辑和批量审核。 |

右上角的动效按钮可以在 **2D、标准、3D** 之间切换。建议在桌面浏览器体验。系统开启「减少动态效果」后，页面会自动关闭动效。

## 本地运行

下载仓库并解压，直接打开 [index.html](index.html)。项目使用原生 HTML、CSS 和 JavaScript，无需安装依赖或构建。

也可以在本地启动静态服务。

```sh
git clone https://github.com/night-k/nova-ui.git
cd nova-ui
python3 -m http.server 8080 --bind 127.0.0.1
```

打开 [本地工作台](http://127.0.0.1:8080/)，或直接进入 [本地组件文档](http://127.0.0.1:8080/nova/)。

## 最小示例

把下面的 HTML 存在仓库根目录，打开页面并点击按钮。

```html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>Nova UI 示例</title>
  <link rel="stylesheet" href="./nova/nova.css">
</head>
<body class="nv-root">
  <button class="nv-btn nv-btn-primary" data-nv-toast="审核通过|课程已归档|success">
    <i data-nv-icon="check"></i>通过审核
  </button>
  <script src="./nova/nova.js"></script>
</body>
</html>
```

基础样式和交互在 [nova.css](nova/nova.css) 与 [nova.js](nova/nova.js) 中。课程表格、批量导入、人员选择等场景按需加载 [academic.js](nova/academic.js)。工作台的页面布局与示例数据在 [dashboard](dashboard/) 中。

## 演示范围

人物、机构和业务数据均为示例。文件由浏览器在本地读取，建议使用内置样例。审批与课程修改会在重新加载后重置。部分菜单、附件和 Word 导出仅展示操作反馈。项目未连接学校系统或真实业务接口。

## 反馈与升级

意见请发到 GitHub，方便后来的人看到同样的问题。

- 交互问题和升级建议：[Issues](https://github.com/night-k/nova-ui/issues)
- 版本记录：[CHANGELOG](CHANGELOG.md)
- 已发布版本：[Releases](https://github.com/night-k/nova-ui/releases)

欢迎在 Issues 留下你在管理系统里遇到的交互问题。
