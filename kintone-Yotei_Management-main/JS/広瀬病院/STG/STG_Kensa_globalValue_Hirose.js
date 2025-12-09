//Demo環境用のグローバル変数
// 施設ごとに異なる変数をここでまとめて定義するようにする。安全のために名前空間を作る方式を取る。名前空間はまずはシンプルな構造で定義する。


var MyNamespace = MyNamespace || {}; // 既に定義されている場合は再定義を防ぐ
  //（注：病院毎に変更！）連携先アプリケーションの変数

  //予約枠アプリ
  MyNamespace.yoyakuwaku_appID = 120;//予約枠アプリのアプリ番号
  MyNamespace.yoyakuwaku_APItoken = "oE8eqKTOWQ4WJ4LXEwit5F7TWEvFl51SrREHAEGL"//予約枠アプリのAPIトークン
  //美容_契約内容アプリ
  MyNamespace.biyou_appID = 127;//美容_契約内容アプリのアプリ番号
  //入退院患者情報アプリ
  MyNamespace.nyutaiin_appID = 113;//入退院患者情報アプリのアプリ番号
  //meiboアプリ
  MyNamespace.meibo_appID = 115;//患者名簿アプリのアプリ番号
