# Googleログイン（Web版）の設定手順

アプリ側の実装は済んでいる。動かすには、次の3つを順番に設定する（どれも認証情報を扱うので本人が行う）。
設定が終わるまでは本番にデプロイしない。デプロイするとログインボタンは出るが、押すとエラーになる。

Supabase プロジェクト: `qbuhacmomygvmtfdatzt`

## 1. Google Cloud Console

https://console.cloud.google.com/ で、辻斬る用のプロジェクトを選ぶ（なければ作る）。

### OAuth 同意画面（「Google Auth Platform」→「ブランディング」など）
- アプリ名: `麻雀 辻斬る！`
- ユーザーサポートメール: 自分のメールアドレス
- アプリのホームページ: `https://tsujigiri.orangezely.com/`
- プライバシーポリシー: `https://tsujigiri.orangezely.com/privacy/`
- 利用規約: `https://tsujigiri.orangezely.com/terms/`
- 承認済みドメイン: `orangezely.com` と `supabase.co`
- 対象（ユーザーの種類）: 外部
- スコープ（データアクセス）: `openid`・`.../auth/userinfo.email`・`.../auth/userinfo.profile` の3つだけ（機密スコープではないので審査は不要）
- 公開ステータス: 「本番環境」にする（「テスト」のままだと登録したテストユーザーしかログインできない）

### OAuth クライアント ID（「クライアント」→「クライアントを作成」）
- アプリケーションの種類: **ウェブ アプリケーション**
- 名前: `tsujigiri-web`
- 承認済みの JavaScript 生成元: `https://tsujigiri.orangezely.com` と `http://localhost:3000`
- 承認済みのリダイレクト URI: `https://qbuhacmomygvmtfdatzt.supabase.co/auth/v1/callback`

作成後に表示される **クライアント ID** と **クライアント シークレット** を控える（チャットには貼らない）。

## 2. Supabase ダッシュボード

https://supabase.com/dashboard/project/qbuhacmomygvmtfdatzt

- **Authentication → Sign In / Providers → Google**: 有効にして、1 のクライアント ID とシークレットを貼って保存
- **Authentication → URL Configuration**
  - Site URL: `https://tsujigiri.orangezely.com`
  - Redirect URLs に追加: `https://tsujigiri.orangezely.com/**` と `http://localhost:3000/**`

## 3. SQL の実行

Supabase ダッシュボードの **SQL Editor** で、リポジトリの `supabase/migrations/20261026_accounts.sql` の中身をすべて貼って実行する。

最後に表示される一覧で、`scores` の INSERT が「確保されていない名前ならスコアを登録可」の1件だけで、cmd が `ALL` の行が無いことを確かめる（`ALL` があると名前の保護が効かない。あれば連絡）。

## 4. 確認（Claude と一緒に）

1. `npm run dev` で http://localhost:3000 を開き、「Google でログイン」から自分のアカウントでログイン
2. ホームが「Googleでログイン中」になり、アカウント画面にメールアドレスと名前が出ること
3. 1回プレイしてから別のブラウザ（またはシークレットウィンドウ）でログインし、履歴・最高段位が引き継がれること
4. ログアウトしてから、その名前でランキング登録しようとすると断られること
5. 問題なければ本番にデプロイ

## 仕組みのメモ
- ログインは Supabase Auth（PKCE）。戻り先は `/auth/callback/`（英語版は `/en/auth/callback/`）
- 記録の保存先は `user_progress`、名前は `profiles`（大文字小文字を区別せず一意）
- アカウント削除は Worker の `/api/account/delete`（既存の Secret `SUPABASE_SERVICE_ROLE_KEY` を使う）
- LINE のアプリ内ブラウザでは Google がログインを拒否するため、`?openExternalBrowser=1` で外部ブラウザに切り替える
- アプリ（iOS/Android）では第2段階まで非表示。iOS でログインを出すには Sign in with Apple も必須
