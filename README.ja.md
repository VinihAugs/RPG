# Arcane Registry

[English](README.md) · [Português brasileiro](README.pt-BR.md)

テーブルトークRPGのキャラクターシートをセッションの合間にも管理できるウェブアプリです。キャラクターごとに能力値やヒット・ポイントを更新し、装備、準備済みの呪文、冒険のメモを保存できます。シートを開いたままダイスも振れます。

[Arcane Legacy · 画面比較とテスト結果](docs/redesign/README.md)

![キャラクターシート](docs/screens/ja/sheet.png)

[ログイン](docs/screens/ja/login.png) · [キャラクター一覧](docs/screens/ja/characters.png) · [ダイスロール](docs/screens/ja/dice.png) · [スマートフォン表示](docs/screens/ja/mobile.png)

## ローカルでの起動

Node.js 22.24、npm 10、起動済みのローカルMongoDB、またはデモ専用のAtlasデータベースを用意してください。リポジトリのルートで次のコマンドを実行します。

~~~sh
npm ci
node -e "const fs=require('node:fs');for(const app of ['frontend','backend']){const f='apps/'+app+'/.env';fs.writeFileSync(f,fs.readFileSync(f+'.example','utf8').replace('JWT_SECRET=','JWT_SECRET='+require('node:crypto').randomBytes(48).toString('hex')),{flag:'wx'})}"
npm run dev
~~~

環境変数ファイルは初回のみ作成します。既存のファイルは上書きしません。[ログイン画面](http://127.0.0.1:8080/auth)で「日本語」を選び、「新規登録」からテスト用アカウントを作成します。「キャラクターを追加」でシートを作り、「キャラクター管理」から削除できます。Googleアカウントや初期データの投入は不要です。

## 構成と設計

~~~mermaid
flowchart LR
  SPA[apps/frontend · React + TypeScript] -->|HTTPS JSON| API[apps/backend · Express]
  API -->|Mongoose| DB[(MongoDB)]
  Rules[packages/domain] --> SPA
  Rules --> API
~~~

npm Workspacesで依存関係を管理し、Viteで画面ごとにコードを分割しています。UIはTailwind CSSとshadcn/uiを使用しています。TanStack Queryのキャッシュはログアウト時に破棄します。ExpressはZodで入力を検証し、ユーザーIDとキャラクターIDの両方でデータを絞り込みます。装備、呪文、メモはキャラクターのドキュメント内に保存し、更新時にバージョンの競合を検出します。タブを切り替える前に変更を保存してください。

日本語、英語、ブラジルポルトガル語に対応しています。ブラウザーの言語が対象外の場合はポルトガル語で表示します。選択した言語はlocalStorageに保存します。i18nextとreact-i18nextを使い、種族やクラスの表示名を既存の保存値から分離しました。ユーザーが入力した名前やメモは翻訳しません。

能力修正値は（能力値 − 10）÷ 2 の小数点以下を切り捨てて求めます。最大HPはクラスの基本値に耐久力修正値を加え、アーマー・クラスは10に敏捷力修正値を加える簡易仕様です。レベルと経験点は個別に管理し、装備の効果は自動計算しません。ダイスは1〜20個、修正値は合計に対して−100〜+100です。Math.randomを使い、履歴の保存や第三者による検証は行いません。

## 環境変数とAPI

| 設定先 | 変数 | 用途 |
|---|---|---|
| APIのみ | MONGODB_URI、JWT_SECRET | 接続先と署名用の秘密鍵。環境ごとに32バイト以上のランダムな値を用意します。 |
| API | FRONTEND_URL、PORT、NODE_ENV | 末尾にスラッシュのないフロントエンドのオリジン、ポート（標準3001）、実行環境。本番はproductionとHTTPSを使用します。 |
| API | TRUST_PROXY_HOPS | 初期値は0です。プロキシの構成を確認してから変更してください。 |
| ブラウザー | VITE_API_URL | /apiを含む公開APIのベースURLです。 |
| 任意 | GOOGLE_CLIENT_ID、VITE_GOOGLE_CLIENT_ID | APIとブラウザーに同一のウェブクライアントIDを指定します。秘密情報はVITE_変数に入れないでください。 |

以下のパスは /api からの相対パスです。

| メソッド | パス | 用途 |
|---|---|---|
| GET | /health | 稼働確認 |
| POST | /auth/register、/auth/login、/auth/google | 新規登録と認証 |
| GET、PUT、POST | /auth/me、/auth/profile、/auth/change-password | 本人情報の取得・変更、パスワード変更 |
| GET、POST | /characters | 一覧（1ページ30件）と作成 |
| GET、PUT、DELETE | /characters/:id | 本人のシートの取得・編集・削除 |
| POST | /characters/:id/heal、/characters/:id/damage | 回復とダメージ |
| GET | /users/stats、/users/export | 本人の統計とデータ出力 |
| GET | /classes、/races、/character-icons | 任意の旧カタログ |

パスワードはbcryptでハッシュ化します。GoogleのIDトークンはサーバーで検証し、メールアドレスだけではアカウントを統合しません。認証済みの操作には、有効期間1時間のJWTをBearerトークンとして送ります。sessionStorageはページの再読み込み後も利用できますが、XSSのリスクがあります。ログアウトしても、コピーされたトークンは有効期限またはパスワード変更まで使用できます。

## テストと公開

~~~sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run e2e
npm audit
~~~

tests/ ではSupertestと一時的なMongoDBを使い、Playwrightとaxeで3言語・2種類の画面サイズを確認します。初回はMongoDBのダウンロードが必要です。既存の実行ファイルはMONGOMS_SYSTEM_BINARYで指定できます。Googleのテストでは公開鍵の取得を模擬します。実際のログインは別途確認が必要です。

個別に起動する場合はnpm run dev:frontendとnpm run dev:backendを使います。公開時はapps/frontend/distをVercelに配置し、Renderでルートからnpm startを実行します。Atlasにはデモ専用のデータベースを用意します。レート制限はプロセス単位です。実機での確認、日本語の校閲、旧カタログの利用許諾の確認が今後の課題です。

[公開手順](DEPLOY_GUIDE.md) · [Google設定](GOOGLE_OAUTH_SETUP.md) · [監査報告書](docs/AUDIT.pt-BR.md)（ポルトガル語）

開発者はViniciusです。保守にAIを活用しています。プロジェクトのコードには[MITライセンス](LICENSE)を適用しています。SRDと第三者の著作物については[権利表記](THIRD_PARTY_NOTICES.md)をご確認ください。
