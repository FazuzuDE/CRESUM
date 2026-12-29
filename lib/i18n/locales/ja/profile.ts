export default {
  'csv.loadQuestion': '重量をどう記録しましたか？',
  'csv.loadExceptions': '種目ごとに調整',
  'csv.withBar': 'バーを含む',
  'csv.platesOnly': 'プレートのみ',
  'csv.unsure': '覚えていない',
  'csv.transferTitle': 'ワークアウトを移行',
  'csv.transferStep': 'ステップ {{step}} / {{total}} · ソースとファイル',
  'csv.transferPrompt': 'トレーニング履歴の移行元を選んでください。',
  'csv.transferAuto': '自動検出',
  'csv.transferAutoHint': 'ファイルをすでにお持ちの場合',
  'csv.transferChoose': 'CSVを選択',
  'csv.transferHelp': '{{source}} からファイルを取得する方法',
  'csv.transferSave': 'ワークアウトをエクスポートしてCSVを保存します。',
  'csv.transferBackupHint': '完全なJSONバックアップは別途復元します。',
  'csv.transferMismatch':
    '{{expected}} が選択されましたが、{{actual}} が検出されました。続行前に形式を確認してください。',
  'csv.transferUseDetected': '{{source}} を使用',
  'csv.transferHevyPath':
    'プロフィール → 設定 → データのエクスポートとインポート',
  'csv.transferStrongPath': '設定 → データをエクスポート（iOS / Android）',
  'csv.transferWorkoutHistory': 'ワークアウト履歴',
  'csv.identityImport': 'インポート',
  'csv.identityVerified': '確認済みの重複',
  'csv.identityReady': 'インポート可能',
  'csv.identityNeedsReview': '確認が必要',
  'csv.identityUnits': '重量の単位',
  'csv.identityCollision': '開始時刻が同じワークアウト',
  'csv.identityHint':
    '履歴にワークアウトがすでにあります。インポート前にファイルの内容と比較してください。',
  'csv.identityReview': '記録を比較 ({{count}})',
  'csv.identityTitle': 'ワークアウトの比較',
  'csv.identityHistory': '履歴内',
  'csv.identitySaved': '保存済み',
  'csv.identityPreserve': '保存済みのワークアウトは変更されません。',
  'csv.identityFile': 'ファイル内',
  'csv.identityChanged': 'データが変更されました',
  'csv.identityUncertain':
    '別のワークアウトかどうかを確実に判断できません。保存済みの記録は変更されません。',
  'csv.identitySkip': 'スキップ',
  'csv.identitySeparate': '別の記録として追加',
  'csv.identityFurtherReview':
    '別の記録として追加するには追加の確認が必要です。',
  'csv.identitySelected': '追加：{{added}} · スキップ：{{skipped}}',
  'csv.identityChoose': '記録ごとに操作を選択してください。',
  'csv.identityBeforeConfirm': 'インポートを確定するまで何も保存されません。',
  'csv.identitySkipped': '明示的にスキップした記録',
  'csv.identityStale':
    'データが変更されました。インポート前に記録を再確認してください。',
  'csv.export': 'トレーニング履歴をCSVで書き出す',
  'csv.undoUnavailable':
    'このインポートには元のデータを確認できるワークアウトがありません。',
  'csv.undoImport': '直近の CSV インポートを取り消す',
  'csv.undoQuestion':
    'このCSVインポートのワークアウト（全{{count}}件）のうち、変更されていないものと、その未変更のクラウドコピーだけを削除しますか？',
  'csv.undoDone':
    'CSV インポートを取り消しました。削除したワークアウト: {{count}} 件。',
  'csv.match': '種目を照合する',
  'csv.matchNeeded':
    'インポートの前に各種目を照合するか、スキップしてください。',
  'csv.skippedRows': 'スキップされた行',
  'csv.units': '単位が記録されていない重量の単位',
  'csv.importScope':
    '重量、回数、対応する有酸素運動の時間を読み込みます。メモ、RPE、距離はプレビューに残ります。',
  'csv.timezone':
    '時差の記載がない日時には、この端末のタイムゾーンを使用します。',
  'csv.skippedExercise': 'スキップ済み',
  'csv.preview': 'CSV プレビュー',
  'csv.choose': 'CRESUM, Hevy または Strong の CSV を選ぶ',
  'csv.readOnly': 'プレビューのみです。履歴は変更されません。',
  'csv.unsupported':
    'CRESUM, Hevy または Strong から書き出したワークアウトの CSV を選んでください。',
  'csv.limit': 'CSV がファイルサイズまたは行数の上限を超えています。',
  'csv.issues': '確認が必要な行',
  'csv.possibleDuplicates': '重複の可能性がある項目',
  'csv.possibleDuplicate': '重複の可能性あり',
  'csv.invalidRow': '{{line}} 行目が無効です',
  'csv.repeatedRow': '{{line}} 行目に重複したセットがあります',
  'csv.unknownUnit': '単位不明',
  'csv.reps': '{{reps}} 回',
  'profile.liveWorkout': 'ロック画面にワークアウトを表示',
  'feedback.title': 'フィードバック',
  'feedback.prompt': '問題の内容や改善案を入力してください',
  'feedback.details': '技術情報を含める',
  'feedback.share': 'メッセージを共有',
  'feedback.error': '共有メニューを開けませんでした。もう一度お試しください。',
  'feedback.addMedia': '写真や動画を追加',
  'feedback.attachmentHint':
    '最大5ファイル、合計20 MBまで。メッセージと添付ファイルは1つのZIPファイルにまとめられます。',
  'feedback.removeMedia': '削除',
  'feedback.removeMediaNamed': '{{name}}を削除',
  'feedback.shareWithMedia': '添付ファイルと共有',
  'feedback.attachmentError':
    'ファイルを追加できませんでした。上限を確認して、もう一度お試しください。',
  'exerciseAction.notes': 'メモ',
  'exerciseAction.weight': '重量',
  'exerciseAction.report': '報告',
  'gym.new': '新しいジム',
  'exerciseAction.art': 'イラスト',
  'gym.saved': '保存済み',
  'gym.group': 'ジムのグループ',
  'gym.noGroup': 'グループなし',
  'gym.slide': 'スライドして確定',
  'gym.inventory': '器具',
  'gym.configured': '設定あり',
  'gym.title': 'ジム',
  'gym.next': '次回のワークアウトで使うジム',
  'gym.none': 'ジムなし',
  'gym.add': 'ジムを追加',
  'gym.edit': 'ジムを編集',
  'gym.manage': 'ジムを管理',
  'gym.single': 'ジム',
  'gym.note': 'メモ',
  'gym.name': 'ジム名',
  'gym.setup': 'マシンの設定',
  'gym.setupHint': '例：座席 4、背もたれ 2',
  'gym.removeQuestion': 'このジムを削除しますか？',
  'gym.missing': 'このジムに登録されていない器具',
  'gym.remove': 'ジムを削除',
  'profile.personalDetails': '個人情報',
  'profile.trainingGoal': 'トレーニングの目標',
  'profile.weightUnits': '単位系',
  'profile.byRegion': '地域に合わせる',
  'profile.pounds': 'ポンド',
  'profile.savePersonalization': '変更を保存',
  'profile.homeDesign': '表示スタイル',
  'profile.homeDesignOriginal': 'オリジナル',
  'profile.notificationTransparency': '通知の透明度',
  'profile.headerOpacity': 'ヘッダーの不透明度',
  'profile.trainingSection': 'トレーニング',
  'profile.myWorkouts': 'マイトレーニング',
  'profile.settingsSection': '設定',
  'profile.appearance': '外観',
  'profile.theme': 'テーマ',
  'profile.theme.system': 'システムに合わせる',
  'profile.theme.light': 'ライト',
  'profile.theme.dark': 'ダーク',
  'profile.theme.systemHint':
    'システムに合わせると、スケジュールによる自動切り替えを含め、端末の外観設定に従います。',
  'profile.dataSection': 'データ',
  'profile.dockTransparency': '下部メニューの透明度',
  'character.pendingShort': '準備中',
  'character.title': 'エクササイズのキャラクター',
  'character.description':
    'エクササイズのイラストに表示するキャラクターを選びます。プロフィールでいつでも変更できます。',
  'character.profileDescription':
    'エクササイズのイラストに表示するキャラクターを選びます。',
  'character.male': '男性',
  'character.female': '女性',
  'character.saving': 'キャラクターを保存中…',
  'character.saveError':
    'キャラクターを保存できませんでした。以前の選択は保持されています。再試行してください。',
  'character.retry': 'キャラクター選択を再試行',
  'character.femalePending': '女性のイラストを準備中です',
  'error.resetIncomplete':
    'ローカルデータをリセットできず、復旧も完了していません。アプリを開いたまま再試行してください。',
  'error.resetRecovered':
    'ローカルデータをリセットできませんでした。保存データは復元されました。再試行してください。',
  'error.resetUntouched':
    'ローカルデータをリセットできませんでした。データは削除されていません。再試行してください。',
  'profile.title': 'プロフィール',
  'profile.subtitle': 'ワークアウトとアプリ情報',
  'profile.back': 'プロフィールに戻る',
  'profile.workouts': 'ワークアウト',
  'profile.routines': '保存したトレーニングルーティン',
  'profile.hidden': '非表示のワークアウト',
  'profile.restoreHint': 'ワークアウトを一覧に戻します。',
  'profile.restore': '元に戻す',
  'profile.restoreLabel': '{{name}}を元に戻す',
  'profile.library': 'エクササイズライブラリ',
  'profile.personalize': 'カスタマイズ',
  'profile.preferences': 'トレーニング設定',
  'profile.backupHint': 'ファイル、履歴、バックアップのスケジュール',
  'profile.connected': 'アカウント接続済み',
  'profile.optionalEmail': 'メールでのログインは任意です',
  'profile.localData': 'ローカルデータ',
  'profile.removeHint':
    'このデバイスに保存されたワークアウトと個人設定を削除します。',
  'profile.reset': 'ローカルデータをリセット',
  'profile.about': 'アプリについて',
  'profile.version': 'バージョン {{version}}',
  'account.title': 'アカウント',
  'account.syncTitle': 'アカウントと同期',
  'account.back': 'アカウントと同期に戻る',
  'account.cresum': 'CRESUMアカウント',
  'account.checking':
    'アカウントのセッションを確認中… ローカルのワークアウトは引き続き利用できます。',
  'account.connected': '{{identity}}として接続中',
  'account.user': 'CRESUMユーザー',
  'account.noCloud':
    'ワークアウトのクラウドバックアップはまだ有効になっていません。',
  'account.signOut': 'ログアウト',
  'account.optional':
    'アカウントは任意です。ワークアウトはオフラインでも利用できます。',
  'account.unavailable': 'メールでのログインはまだ利用できません。',
  'account.email': 'メールアドレス',
  'account.send': 'コードを送信',
  'account.codePrompt': '{{email}}に送信された6桁のコードを入力してください。',
  'account.codeLabel': 'メールの6桁のコード',
  'account.codePlaceholder': '6桁のコード',
  'account.verify': 'コードを確認',
  'account.resend': 'コードを再送信',
  'account.changeEmail': 'メールアドレスを変更',
  'account.later': '今後対応予定',
  'account.apple': 'Appleで続ける',
  'account.google': 'Googleで続ける',
  'account.retry': 'アカウント設定を再試行',
  'account.resent': '新しいコードを送信しました。',
  'account.sent': 'メールに記載された6桁のコードを入力してください。',
  'account.deleted':
    'アカウントを削除しました。ローカルのワークアウトと保存済みバックアップファイルは保持されています。',
  'deletion.confirmed':
    'アカウントの削除は確認済みですが、ローカルのセッションの消去が完了していません。ローカルのワークアウトは保持されています。',
  'deletion.cleaning': '消去中…',
  'deletion.retryCleanup': 'セッションの消去を再試行',
  'deletion.pending':
    'アカウントの削除は確認できていません。クラウドバックアップは一時停止中です。同じアカウントでログインして再試行するか、ローカルのワークアウトを引き続き利用してください。',
  'deletion.question': '{{account}}を削除しますか？',
  'deletion.thisAccount': 'このアカウント',
  'deletion.warning':
    'アカウントとクラウドのワークアウト履歴は完全に削除されます。ローカルのワークアウト、ルーティン、保存済みバックアップファイルはこのデバイスに残ります。',
  'deletion.exclusions':
    'この操作では、エクスポートしたファイル、他のデバイスのローカルコピー、プロバイダーのバックアップは消去されません。',
  'deletion.typeLabel':
    'アカウントの削除を確認するにはDELETEと入力してください',
  'deletion.type': 'DELETEと入力',
  'deletion.deleting': 'アカウントを削除中…',
  'deletion.permanent': 'アカウントを完全に削除',
  'deletion.keep': 'アカウントを保持',
  'deletion.retry': 'アカウントの削除を再試行',
  'deletion.delete': 'アカウントを削除',
  'deletion.disabled': 'このビルドではアカウントの削除はまだ利用できません。',
  'backup.title': 'バックアップと復元',
  'backup.description':
    'ワークアウト、進行中のセッション、プログラム、プロフィール、体重測定のコピーをファイルに保存します。ファイルには個人データが含まれ、暗号化されていません。',
  'backup.export': 'バックアップをエクスポート',
  'backup.destination':
    'コピーを保存するには、共有シートで「ファイルに保存」などの保存先を選んでください。',
  'backup.checking': 'バックアップを確認中…',
  'backup.restore': 'バックアップを復元',
  'backup.active':
    '復元する前に、進行中のワークアウトを終了するか破棄してください。エクスポートは引き続き利用できます。',
  'backup.replaceTitle': 'ローカルデータを置き換えますか？',
  'backup.replace': 'バックアップで置き換える',
  'backup.keep': '現在のデータを保持',
  'backup.summary':
    'バックアップ：{{date}}。完了したワークアウト{{workouts}}件、保存したルーティン{{routines}}件、体重測定{{measurements}}件。進行中のワークアウト：{{active}}。プロフィールとプログラム設定を含む、このデバイス上のCRESUMデータすべてをバックアップで置き換えます。2つのコピーは統合されません。',
  'backup.yes': 'あり',
  'backup.no': 'なし',
  'backup.back': 'バックアップに戻る',
  'backup.filename': 'CRESUMバックアップファイル',
  'backup.import': '履歴をインポート',
  'backup.checked': '✓ ファイル確認済み',
  'backup.total': 'ファイル内のワークアウト',
  'backup.new': '新しいワークアウト',
  'backup.existing': '履歴に登録済み',
  'backup.historyStays': '現在の履歴は保持されます。',
  'backup.importHint':
    '既存のワークアウトIDはスキップします。完了したワークアウトのみ追加されます。ルーティン、進行中のセッション、プロフィール設定はインポートされません。',
  'backup.checkingFile': 'ファイルを確認中…',
  'backup.chooseAnother': '別のファイルを選択',
  'backup.last': '最後のローカルコピー',
  'backup.noCopy': '保存済みコピーはまだありません',
  'backup.copyCounts': 'ワークアウト{{workouts}}件 · ルーティン{{routines}}件',
  'backup.exportSaved': '保存済みコピーをエクスポート',
  'backup.automaticTitle': '自動バックアップ',
  'backup.automatic': '自動バックアップ',
  'backup.frequency': '頻度',
  'backup.everyWorkout': 'ワークアウトごと',
  'backup.weekly': '毎週',
  'backup.monthly': '毎月',
  'backup.frequencyLabel': 'バックアップの頻度：{{frequency}}',
  'backup.automaticHint':
    '「ワークアウトごと」のコピーは保存成功後に作成されます。毎週・毎月のコピーはアプリを開いている間、または次に開いたときに作成され、進行中のワークアウトの終了を待ちます。コピーはアプリ内に保存されるため、デバイスの紛失やアプリの削除には対応できません。その備えとしてファイルをエクスポートしてください。',
  'backup.nativeOnly':
    'iOS・Androidアプリで自動ファイルコピーを利用できます。ここではファイルのエクスポートとインポートを利用できます。',
  'backup.retrySettings': 'バックアップ設定を再試行',
  'backup.restoreAll': 'すべてのデータを復元',
  'backup.fullHint': '完全なバックアップでこのデバイスのデータを置き換えます。',
  'backup.privacy':
    'バックアップファイルには個人データが含まれ、暗号化されていません。エクスポート時の共有シートで保存先を選んでください。',
  'backup.activeImport':
    'インポートや復元の前に、進行中のワークアウトを終了するか破棄してください。エクスポートは引き続き利用できます。',
  'sync.savedHere': '端末に保存しました',
  'sync.lastFull': '前回の完全同期',
  'sync.never': 'まだありません',
  'sync.different': 'バージョンが異なります',
  'sync.signIn': '同期するにはログインしてください',
  'sync.off': 'クラウドバックアップはオフです',
  'sync.paused': 'クラウドバックアップは一時停止中です',
  'sync.synced': '同期済み',
  'sync.syncing': '同期中…',
  'sync.error': '同期できませんでした',
  'sync.unavailable': 'クラウドバックアップは利用できません',
  'sync.pending': '同期保留中',
  'sync.offHint':
    '有効にすると、別のアカウントに紐付いていないこのデバイスのワークアウトを追加し、既存のクラウド履歴と統合します。',
  'sync.pausedHint':
    '再開すると、このデバイスの履歴とアカウントの履歴を統合します。クラウドの履歴は削除されていません。',
  'sync.syncedHint':
    'このアカウントに紐付いた完了済みワークアウトはバックアップされています。別のアカウントに紐付いたワークアウトは別に保持されます。進行中のワークアウトと設定はこのデバイスに残ります。',
  'sync.conflictHint':
    'デバイスとアカウントでワークアウトの内容が異なります。両方を確認して保持するものを選ぶか、後で決めてください。',
  'sync.authHint':
    'アカウントのセッションを確認できませんでした。再試行するか、もう一度ログインしてください。',
  'sync.invalidHint':
    '一部のバックアップデータを検証できませんでした。ローカルコピーを保持して再試行してください。',
  'sync.localHint':
    'ワークアウトはこのデバイスで引き続き利用できます。同期が完了しない場合は接続を確認してください。',
  'sync.review': '競合するワークアウトを確認',
  'sync.enable': 'クラウドバックアップを有効にする',
  'sync.resume': 'クラウドバックアップを再開',
  'sync.now': '今すぐ同期',
  'recovery.retry': '復旧を再試行',
  'recovery.preparing': 'ローカルデータを準備中…',
  'recovery.checking': 'ローカルデータを確認中…',
  'reset.title': 'CRESUMをリセットしますか？',
  'reset.warning':
    'このデバイス上のCRESUMの全ローカルデータ（ワークアウト、履歴、テンプレート、進行中のワークアウト、体重測定、ワークアウトの非表示設定、カスタマイズ、初期設定データ）は完全に削除されます。保存済みバックアップファイルとバックアップのアカウント紐付けは保持され、自動バックアップはオフになります。クラウドの履歴は削除されません。クラウドバックアップは「再開」を選ぶまで一時停止します。ログアウトはされません。この操作は取り消せません。',
  'reset.keep': 'データを保持',
  'reset.busy': 'リセット中…',
  'error.authGeneric':
    'アカウントの操作を完了できませんでした。再試行してください。',
  'error.authSend': 'コードを送信できませんでした。再試行してください。',
  'error.authVerify':
    'コードが無効か期限切れです。再試行するかコードを再送信してください。',
  'error.authSignOut':
    'ログアウトできませんでした。接続を確認して再試行してください。',
  'error.authRate':
    'リクエストが多すぎます。しばらく待ってから再試行してください。',
  'error.authConnection':
    'ログインサービスに接続できませんでした。接続を確認して再試行してください。',
  'error.authRecovery':
    'アカウントの復旧用メタデータを検証できませんでした。アカウント設定を再試行してください。ローカルのワークアウトは利用できます。',
  'error.authSetup':
    'アカウント設定を利用できません。ローカルのワークアウトは利用できます。',
  'error.authSession':
    'アカウントのセッションを復元できませんでした。ローカルのワークアウトは利用できます。',
  'error.authPartialSignOut':
    'このデバイスではログアウトしましたが、他のデバイスでのログアウトは確認できませんでした。',
  'error.deletionUnavailable': 'アカウントの削除は利用できません。',
  'error.deletionAccount':
    '削除を再試行する前に、同じアカウントにログインしてください。',
  'error.deletionCleanup':
    'アカウントの削除は確認済みですが、ローカルのセッションの消去が完了していません。消去を再試行してください。ローカルのワークアウトは保持されています。',
  'error.deletionPending':
    'アカウントの削除は確認できていません。クラウドバックアップは一時停止中です。削除を再試行するか、ローカルのワークアウトを引き続き利用してください。',
  'error.backupOpen': 'バックアップを開けませんでした。再試行してください。',
  'error.backupInvalid':
    '有効なCRESUMバックアップではありません。ローカルデータは変更されていません。',
  'error.backupSettings': 'バックアップ設定を利用できません。',
  'error.localOperation':
    'ローカルデータの操作に失敗しました。再試行してください。',
  'error.localRecovery':
    'ローカルデータの復旧が完了していません。アプリを開いたまま、先に復旧を再試行してください。',
  'error.reset':
    'ローカルデータをリセットできませんでした。再試行してください。',
  'error.backupProcessingLimit':
    'このバックアップは安全に処理できるサイズを超えています。',
  'error.backupTooLarge': '20 MiB未満のバックアップを選んでください。',
  'error.backupShare': 'このデバイスではファイル共有を利用できません。',
  'error.backupRead': '選択したファイルを読み込めませんでした。',
  'error.backupRestore':
    'バックアップを復元できませんでした。以前のローカルデータは復元されました。再試行してください。',
  'error.backupPending':
    'バックアップと復元を使う前に、ローカルデータの復旧を完了してください。',
  'error.backupBusy': '復元はすでに進行中です。',
  'error.backupActive':
    'バックアップを復元する前に、進行中のワークアウトを終了するか破棄してください。',
  'error.backupUnsaved':
    'バックアップと復元を使う前に、ワークアウトの変更を保存するか保存を再試行してください。',
  'error.backupNoSaved': '利用できる保存済みコピーがありません。',
  'error.hiddenWorkouts':
    '非表示のワークアウトを更新できませんでした。再試行してください。',
  'backup.savedExport':
    '保存済みのローカルコピーをエクスポート用に開きました。アプリ外に保存するには保存先を選んでください。',
  'backup.restored':
    'バックアップを復元しました。ローカルデータは選択したコピーで置き換えられました。',
  'backup.shared':
    'バックアップの共有を終了しました。保存先を選んだ場合のみコピーが保存されます。',
  'conflict.intro':
    '異なるワークアウトへの変更は自動で統合されます。同じワークアウトの異なるバージョンは、保持するものを選んでください。日時だけでは正しいバージョンは決まりません。',
  'conflict.checking': 'ワークアウトを確認中…',
  'conflict.loadError':
    '競合を読み込めませんでした。同期を再試行してください。',
  'conflict.changedError':
    'ワークアウトが変更されました。最新のバージョンを確認してから選んでください。',
  'conflict.authError':
    'アカウントのセッションが変更されました。続けるには再ログインしてください。',
  'conflict.invalidError':
    'バックアップデータを検証できませんでした。ローカルの履歴は保持されています。同期を再試行してください。',
  'conflict.finishError':
    '完了できませんでした。履歴は保持されています。同期を再試行して最後の選択を復旧してください。',
  'conflict.signOutError': 'ログアウトできませんでした。再試行してください。',
  'conflict.otherAccount':
    'このワークアウトは別のアカウントに属しています。ここでは置き換えられません。',
  'conflict.active':
    'このワークアウトは進行中です。終了してから確認してください。',
  'conflict.same':
    '両方のバージョンは一致しました。同期を再試行して競合一覧を更新してください。',
  'conflict.unavailable':
    'このワークアウトは比較できなくなりました。同期を再試行してください。',
  'conflict.saveNewQuestion':
    'デバイスの内容を新しいワークアウトとして保存しますか？',
  'conflict.saveBothQuestion': '両方のワークアウトを保存しますか？',
  'conflict.removeQuestion': 'デバイスのワークアウトを削除しますか？',
  'conflict.keepDeviceQuestion': 'デバイスのバージョンを保持しますか？',
  'conflict.keepCloudQuestion': 'クラウドのバージョンを保持しますか？',
  'conflict.saveNewHint':
    'デバイスのバージョンを、履歴と進捗に新しいワークアウト1件として保存します。削除済みのクラウドのワークアウトは削除されたままです。',
  'conflict.saveBothHint':
    'デバイスのバージョンを新しいワークアウトとして保存します。クラウドのバージョンはそのまま保持されます。両方が履歴と進捗に集計されます。',
  'conflict.removeHint':
    'クラウドでの削除に合わせて、このデバイスからワークアウトを削除します。',
  'conflict.replaceCloudHint':
    '選択したバージョンでクラウドのバージョンを置き換えます。',
  'conflict.replaceDeviceHint':
    '選択したバージョンでデバイスのバージョンを置き換えます。',
  'conflict.saveBoth': '両方のワークアウトを保存',
  'conflict.remove': 'デバイスのワークアウトを削除',
  'conflict.replaceCloud': 'クラウドのバージョンを置き換える',
  'conflict.replaceDevice': 'デバイスのバージョンを置き換える',
  'conflict.backComparison': '比較に戻る',
  'conflict.highlights':
    '強調されたセットは内容が異なります。セットの値が同じでも、保存された種目やプログラムの詳細が異なる場合があります。',
  'conflict.deleted': 'クラウドで削除済み',
  'conflict.deletedHint':
    'デバイスのバージョンを新しいワークアウトとして保持するか、削除を受け入れてください。削除済みワークアウト自体は復元されません。',
  'conflict.saveNew': 'デバイスの内容を新しいワークアウトとして保存',
  'conflict.acceptDeletion': 'クラウドでの削除を受け入れる',
  'conflict.more': 'その他の選択肢',
  'conflict.saveSeparate': '両方を別々のワークアウトとして保存',
  'conflict.backList': '競合一覧に戻る',
  'conflict.untitled': '無題のワークアウト',
  'conflict.none': '確認が必要な競合はありません',
  'conflict.retry': '同期を再試行',
  'conflict.later': '後で決める',
  'conflict.deviceVersion': 'デバイスのバージョン',
  'conflict.cloudVersion': 'クラウドのバージョン',
  'conflict.started': 'ワークアウト：{{date}}',
  'conflict.finished': '終了：{{date}}',
  'conflict.unknownEdit': '編集日時不明',
  'conflict.volume': '記録されたトレーニング量 {{volume}} {{weightUnit}}',
  'conflict.noVolume': 'トレーニング量を取得できません',
  'conflict.partialVolume':
    '完了した{{completed}}セット中{{measured}}セットにトレーニング量のデータがあります',
  'conflict.target':
    '目標：{{min}}～{{max}}回 · 休憩{{restMin}}～{{restMax}}秒',
  'conflict.targetPerSide':
    '目標：左右各{{min}}～{{max}}回 · 休憩{{restMin}}～{{restMax}}秒',
  'conflict.set': 'セット{{number}}',
  'conflict.noSets': 'セットなし',
  'conflict.noExercises': 'エクササイズなし',
  'conflict.keep': 'このバージョンを保持',
  'conflict.keepDevice': 'デバイスのバージョンを保持',
  'conflict.keepCloud': 'クラウドのバージョンを保持',
  'conflict.complete': '完了',
  'conflict.incomplete': '未完了',
  'conflict.setValue': '{{weight}} kg × {{reps}} · {{status}}',
  'conflict.setValueBoth': '{{weight}} kg × {{reps}} / {{other}} · {{status}}',
  'profile.saved': {
    other: '保存したワークアウト{{count}}件',
  },
  'profile.exercises': {
    other: 'エクササイズ{{count}}種目',
  },
  'backup.importCount': {
    other: 'ワークアウト{{count}}件をインポート',
  },
  'backup.imported': {
    other:
      'ワークアウト{{count}}件をインポートしました。既存の履歴は保持されました。',
  },
  'conflict.completed': {
    other: '完了したセット{{count}}セット',
  },
} as const;
