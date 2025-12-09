//Kensa_globalValue_*.jsをこのファイルより先に読み込む
//モバイル版のファイルはmobile.app.→mobile.mobile.app.だけでOK


(function($) {
  'use strict';

  //URLの取得
  const currentURL = kintone.api.url('/k/v1/app', true);//URLの取り出し。例：「'https://seikohkai.cybozu.com/k/guest/10/v1/mobile.app.json'」
  let urlLength = currentURL.length;//urlの文字数
  let slicedURL = currentURL.slice(0, urlLength -11);//例：'https://seikohkai.cybozu.com/k/guest/10/'

  //編集不可にするフィールド
  let disableFields = ['タイトル','Status1','ID_Cor','Name_Kanji_Cor','Name_Kana_Cor','Sex_Cor','BirthDay_Cor','Age_Cor2'];//患者情報は必ず自動取得するので編集させない

  let listModelist = [
    "検査リスト","カナ_list","入退院アプリID_list","入院日時_list","退院日時_list","年齢_list","性別_list","患者ID_list","検査日_list","検査追加日_list","氏名_list","病室_list","検査結果_list","生年月日_list",
    "検査項目_一括","検査年","検査月","期間1","期間2","並び順"
    ];//一括処理モードのときの項目

  let nyuinModelist = [
    "タイトル","Status1","カナ検索","患者ID検索","ID_Cor","Name_Kanji_Cor","Name_Kana_Cor","Sex_Cor","Age_Cor2","BirthDay_Cor","InDay1","OutDay1","身長","体重","RoomNo_Cor","病名","Zenjitsu1"
    ];
  let gairaiModelist = [
  "タイトル","Status1","カナ検索_外来用","患者ID検索_外来用","ID_Cor","Name_Kanji_Cor","Name_Kana_Cor","Sex_Cor","Age_Cor2","BirthDay_Cor"
  ];
  let hatsunetsulist = ["特記事項_発熱外来","保険証_医療証","SPO2"];
  let hideList = [
    "meiboアプリID_Auto","meiboアプリID_Auto_患者IDサーチ","入退院アプリID_Auto","入退院アプリID_Auto_患者IDサーチ",
    "Name_Kanji_Cor_Gairai","Name_Kana_Cor_Gairai","Sex_Cor_Gairai","ID_Cor_Gairai","Age_Cor2_Gairai","作成モード",
    "予約表タイトル2","概要_2","特記事項_印刷用2","病院名1","病院名2","QR_image"
    ];
  let arrayList = ["check_cost","アポの取り直し","MRSO","特記事項_CT","特記事項_各種超音波外来","特記事項_上下部内視鏡検査","特記事項_尿素呼気試験","特記事項_協会けんぽ","特記事項_発熱外来","ShijiDr","門真市の項目","保険証_医療証"];//配列(チェックボックスや複数選択)項目
  //予約枠アプリからGETするフィールドを指定
  let getYoyakuRec = [
    "$id","日付","項目","予約枠","全体の予約率"
  ];
  //予約枠アプリに関するかどうかを各所で判定する材料
  let boolYoyaku1 = (event) => {
    return Boolean(
      event.record.検査項目1.value === "外来診察" ||
      event.record.検査項目1.value === "発熱外来" ||
      event.record.検査項目1.value === "CT" ||
      //event.record.検査項目1.value === "ポータブル" ||
      event.record.検査項目1.value === "各種超音波外来" ||
      event.record.検査項目1.value === "心臓超音波外来" ||
      event.record.検査項目1.value === "上下部内視鏡検査" ||
      event.record.検査項目1.value === "SPO2検査" ||
      event.record.検査項目1.value === "簡易PSG" ||
      event.record.検査項目1.value === "ホルター心電図" ||
      event.record.検査項目1.value === "各種健診" ||
      event.record.検査項目1.value === "ワクチン" ||
      event.record.検査項目1.value === "尿素呼気試験" ||
      event.record.検査項目1.value === "カプセル内視鏡" ||
      event.record.検査項目1.value === "栄養指導" ||
      event.record.検査項目1.value === "インフルエンザワクチン" ||
      event.record.検査項目1.value === "レーザー脱毛" ||
      event.record.検査項目1.value === "胃バリウム" ||
      event.record.検査項目1.value === "骨密度"
    );
  };
  //「**の項目」のようなサブ項目が続くものは、それを通す様にフローを変更するので、変数を作る。フィールドコード名が1対1の対応をしないので、スプシで整理してJSONとして出力し、parseする。⇨https://docs.google.com/spreadsheets/d/1L-xHnAxqVPKRRNc02SIpi6rU-XMvsnKvrN9rs_DqvRE/edit?gid=1248741#gid=1248741 
  const koumokuFields_json = JSON.parse('{"data":[{"検査項目1":"外来診察","サブ項目":"外来診察の項目"},{"検査項目1":"CT","サブ項目":"CTの項目"},{"検査項目1":"各種超音波外来","サブ項目":"超音波の項目"},{"検査項目1":"心臓超音波外来","サブ項目":"超音波の項目"},{"検査項目1":"上下部内視鏡検査","サブ項目":"内視鏡の項目"},{"検査項目1":"各種健診","サブ項目":"健診の項目"}]}')
  //console.log(koumokuFields_json);//中身がちょっと複雑なのでconsoleに出して復習しやすくする
  let Arr_kensa1_sub = koumokuFields_json.data.map((x) => x.検査項目1);//サブ項目のある検査項目1の値を配列にする。
  let Arr_subfields = koumokuFields_json.data.map((x) => x.サブ項目);//サブ項目のフィールドコード名を配列にする。
  let boolSub_filled = false;//falseで定義
  //サブ項目の中身を"内容"に書く。重複したサブ項目を持つ場合があるので、重複なしの配列を作る。
  let NoDupKoumoku = Array.from(new Set(Arr_subfields));
  console.log("サブ項目一覧", Arr_subfields);
  console.log("重複削除したサブ項目一覧", NoDupKoumoku);

  //検診のコース名が入ったフィールド（門真市）の項目は配列なので別扱い
  let kenshinCourse = ["正幸会健診の項目", "ベネフィットワンの項目","ウェルネスの項目","イーウェルの項目"];//,"門真市の項目"];
  let tokkiKoumoku = ["上下部内視鏡検査","CT","尿素呼気試験"];//,"各種超音波外来"と"心臓超音波"は共通の項目を使うので別にする。　"協会けんぽ"は、項目（検査項目1）ではなく検診の項目なので別扱いにする。
  //  let tokkiKoumoku_echo = ["各種超音波外来","心臓超音波"];

  

  let  startTime;
  let  endTime;


  //ゼロ埋め用function（数字の頭に0をlength-1個だけ付けて、末尾から6文字取り出す）
  function zeroPadding(number, length){
   return (Array(length).join('0') + number).slice(-length);
 }



  //条件によって表示項目を選択する部分はfunctionにする。
  function fieldShow(event){
      var record = event.record;
      var User = kintone.getLoginUser(); //ユーザー名の取得

      //操作禁止項目
      disableFields.forEach((item) =>{record[item].disabled = true;});
      //検査項目は一度選んだら編集不可にする(バグ防止のため)
      record.検査項目1.disabled = Boolean(record.検査項目1.value);
      //検査項目や実施日に値が入ってたらエラーは消す
      if(record.検査項目1.value){record.検査項目1.error = null;}
      if(record.実施日.value){record.実施日.error = null;}

  		//~~~~条件によって表示項目を選択するためにBooleanを変数化~~~~
      var boolKekka = Boolean(record.検査結果.value === "陽性" || record.検査結果.value === "陰性" || record.検査結果_コロナインフル同時検査.value === "コロナ：陰性、インフル：陰性" || record.検査結果_コロナインフル同時検査.value === "コロナ：陰性、インフル：陽性" || record.検査結果_コロナインフル同時検査.value === "コロナ：陽性、インフル：陰性" || record.検査結果_コロナインフル同時検査.value === "コロナ：陽性、インフル：陽性");//結果が出た時
      var boolMijisshi = Boolean(record.検査結果.value === "実施できなかった" || record.検査結果_コロナインフル同時検査.value === "実施できなかった");
      let boolKensa1 = Boolean(record.検査項目1.value === "コロナ_PCR検査" || record.検査項目1.value === "コロナ_抗原検査" || record.検査項目1.value === "インフルエンザ_抗原検査" || record.検査項目1.value === "コロナ・インフルエンザ_抗原同時検査");//"検査結果"を使うもの
      let boolKensa2 = Boolean(record.検査項目1.value === "心電図" || record.検査項目1.value === "ABI" || record.検査項目1.value === "栄養指導");//"実施状況"を使うもの
      let boolIC = Boolean(record.検査項目1.value==="IC");//IC
      //予約枠で制御する項目(<検査項目1>)が選択されていて、且つ、予約枠IDが取り込まれているかどうか（予約枠を選択しているかどうか）
      let boolYoyakuwaku_kakutei = boolYoyaku1(event) && Boolean(record.予約枠ID.value);
      //時刻が必要な項目（IDのときは実施日を入れてから判断で、回診時なら非表示）
      let boolJikoku = Boolean(boolYoyakuwaku_kakutei || (record.検査項目1.value==="IC" && record.実施日.value && !record.回診時.value));
      let boolVaccine = Boolean(record.検査項目1.value === "コロナ_ワクチン1回目" || record.検査項目1.value === "コロナ_ワクチン2回目" || record.検査項目1.value === "コロナ_ワクチン3回目");
      let boolJisshi = Boolean(record.実施状況.value === "実施済");
      //~~~~

  		kintone.mobile.app.record.setFieldShown('検査項目1', Boolean(record.Name_Kanji_Cor.value));
      /*複雑な状況になるので、"実施日"の表示タイミングについては、
        フローチャートを参考にしながら以下に整理しなおす（https://www.figma.com/board/KBCgha3mnkYk8DsQQlQ8Lf/%E4%BA%88%E5%AE%9A%E7%AE%A1%E7%90%86%E3%82%A2%E3%83%97%E3%83%AA%E3%81%AE%E3%83%95%E3%83%AD%E3%83%BC%E5%9B%B3?node-id=20-529&t=8x9LvDSzi3hdL6nk-0）
        <予約枠制御をする項目かどうか>
          No：実施日を表示
          Yes：<サブ項目があるかどうか>
            |_No：実施日を表示
              Yes：<胃カメラかどうか>
                |_No：実施日を表示
                  Yes：胃・大腸カメラを選択したら、実施日を表示*/
      
      Arr_subfields.forEach((item)=> {if(record[item].value){boolSub_filled = true;}})//どれかひとつでもtrueならtrue
//      console.log(Arr_kensa1_sub, Arr_subfields);
      console.log(boolSub_filled);
      //まず、検査項目は必ず入力されていないと実施日を表示しない
      if(record.検査項目1.value){
        if(!boolYoyaku1(event)){
          //検査項目1が選択されていて、それが予約枠制御しない場合は"実施日"を表示
          kintone.mobile.app.record.setFieldShown('実施日', true);
        }else{
          //予約枠制御をするものはさらに条件分け
          if(!Arr_kensa1_sub.includes(record.検査項目1.value)){
            //検査項目1がサブ項目を持たないものは、"実施日"を表示
            kintone.mobile.app.record.setFieldShown('実施日', true);
            //さらに実施日が決まれば予約枠をGETして表示
            if(record.実施日.value){getYoyakulist(event);}
          }else if(boolSub_filled || record.検査項目1.value ==="外来診察"){
           //サブ項目を持つものはサブ項目が入ったら表示、ただし、外来診察の項目は必須ではないので表示だけして選ばなくても実施日を表示、また、内視鏡の項目かつその内容が胃カメラのときは別の流れ
           if(!record.内視鏡の項目){
            //内視鏡の項目以外の場合はそのまま実施日を表示
             kintone.mobile.app.record.setFieldShown('実施日', true);
            //さらに実施日が決まれば予約枠をGETして表示
            if(record.実施日.value){getYoyakulist(event);}
           }else{
             //内視鏡の項目の場合は、内視鏡の項目の内容によって変わる
             if(record.内視鏡の項目.value !== "胃カメラ"){
               //胃カメラ以外（大腸カメラ or 経鼻カメラ）だったらそのまま実施日を表示
               kintone.mobile.app.record.setFieldShown('実施日', true);
              //さらに実施日が決まれば予約枠をGETして表示
              if(record.実施日.value){getYoyakulist(event);}
             }else{
              //胃カメラだったら、胃・大腸カメラ？を表示
                kintone.mobile.app.record.setFieldShown('胃_大腸カメラ', record.内視鏡の項目.value === "胃カメラ");
                 //胃・大腸カメラ？が選択されたら実施日を表示。これを予約枠を選択した後で変更し直すとその後に枠がないときも大腸カメラのレコードを作ってしまってバグるので、disabledにする。
                if(record.胃_大腸カメラ.value){
                   kintone.mobile.app.record.setFieldShown('実施日', true);
                  record.胃_大腸カメラ.disabled = true;                   
                  //さらに実施日が決まれば予約枠をGETして表示
                  if(record.実施日.value){getYoyakulist(event);}
                } 
              }
           } 
         }
        }
      }

//      kintone.mobile.app.record.setFieldShown('実施日', Boolean(record.検査項目1.value));
  		kintone.mobile.app.record.setFieldShown('備考', Boolean(record.検査項目1.value));
  		kintone.mobile.app.record.setFieldShown('開始時刻', boolJikoku); //時刻が必要な項目の時だけ表示

  		//予約枠を選択したものは開始時刻と終了時刻を手動変更できなくする。特記事項も表示する。
  		if(boolYoyakuwaku_kakutei){
  		  record.開始時刻.disabled = true;
  		  record.終了時刻.disabled = true;
  		}
      //美容系の場合は、開始時刻が有限の値のときに、契約関係のものを表示
      if(record.検査項目1.value == "レーザー脱毛" && record.開始時刻.value){
        kintone.mobile.app.record.setFieldShown('Contract_lookup',true);
        kintone.mobile.app.record.setFieldShown('Contract_ID',true);
//        kintone.mobile.app.record.setFieldShown('Number_of_reservation',true);
        kintone.mobile.app.record.setFieldShown('Number_of_reservation_new',true);
      }

      //特記事項の表示設定
      tokkiKoumoku.forEach((item)=>{
        kintone.mobile.app.record.setFieldShown('特記事項_' + item, record.検査項目1.value === item);//CT等
      });
      //超音波の特記事項は共通で使うので別途設定。
      kintone.mobile.app.record.setFieldShown('特記事項_各種超音波外来', record.検査項目1.value === "各種超音波外来" || record.検査項目1.value === "心臓超音波外来");
      //健診の特記事項は検査項目1ではなく健診の項目で条件分け
      kintone.mobile.app.record.setFieldShown('特記事項_協会けんぽ', record.健診の項目.value === "協会けんぽ");


      //検査結果は同時検査のときだけ別の窓を開く
  		kintone.mobile.app.record.setFieldShown('検査結果', boolKensa1 && record.検査項目1.value !== "コロナ・インフルエンザ_抗原同時検査");
  		kintone.mobile.app.record.setFieldShown('検査結果_コロナインフル同時検査', boolKensa1 && record.検査項目1.value === "コロナ・インフルエンザ_抗原同時検査");
  		
      //実施状況やコストの表示設定
  		kintone.mobile.app.record.setFieldShown('実施状況', boolKensa2 || boolIC);
  		kintone.mobile.app.record.setFieldShown('check_cost', (boolKekka || boolJisshi) && !boolIC); //ICはコスト取らないはず。
      //ICの独自項目
  		kintone.mobile.app.record.setFieldShown('アポの取り直し', Boolean(record.実施状況.value === "電話が繋がらなかった"));
      kintone.mobile.app.record.setFieldShown('事由', boolIC);
  		kintone.mobile.app.record.setFieldShown('事由_詳細', boolIC);

      //検査項目ごとに対応する項目（プルダウン）を表示する。重複する項目もあるので、if文で分けてtrueを入れる(record.検査項目1.value === item.検査項目1を入れると、重複した時に後のもので置き換えられてしまう)。
      koumokuFields_json.data.forEach((item) => {
        if(record.検査項目1.value === item.検査項目1){kintone.mobile.app.record.setFieldShown(item.サブ項目, true);}
      })

      //心臓超音波だったら必ず心臓超音波を選択して、変更不可にする
      if(record.検査項目1.value === "心臓超音波外来"){
        record.超音波の項目.value = "心臓超音波";
        record.超音波の項目.disabled = true;
      }


      //健診の項目ごとにそれぞれの項目（プルダウン）を表示
      kintone.mobile.app.record.setFieldShown('正幸会健診の項目', record.健診の項目.value === "正幸会健診");
      kintone.mobile.app.record.setFieldShown('MRSO', record.健診の項目.value === "正幸会健診");//正幸会病院検診のときのみこれを出す。
      kintone.mobile.app.record.setFieldShown('ベネフィットワンの項目', record.健診の項目.value === "ベネフィットワン");
      kintone.mobile.app.record.setFieldShown('ウェルネスの項目', record.健診の項目.value === "ウェルネス");
      kintone.mobile.app.record.setFieldShown('イーウェルの項目', record.健診の項目.value === "イーウェル");
      kintone.mobile.app.record.setFieldShown('門真市の項目', record.健診の項目.value === "門真市");
      kintone.mobile.app.record.setFieldShown('協会けんぽの項目', record.健診の項目.value === "協会けんぽ");


      //検診の項目のいずれかが選択されたら、結果通知方法を表示
      kenshinCourse.forEach((item)=>{
        if(record[item].value){
          kintone.mobile.app.record.setFieldShown('検査結果の通知方法', true);
        }
      });
      if(record.門真市の項目.value.length >0){
        kintone.mobile.app.record.setFieldShown('検査結果の通知方法', true);
      }

    //発熱外来は保険証の添付ファイルも見えるようにする。
      if(record.検査項目1.value ==="発熱外来"){
        hatsunetsulist.forEach((item)=>{
          kintone.mobile.app.record.setFieldShown(item, true);
        });
      }

      //DOM操作, ICのときだけプルダウン用のスペースを表示
      if(record.検査項目1.value === "IC"){
  		  $('.control-spacer-field-gaia').eq(0).show();
      }else{
        $('.control-spacer-field-gaia').eq(0).hide();
      }

      //特記事項の自動選択
      //尿素呼気検査のときは必ず特記事項を選択する。
      if(record.検査項目1.value ==="尿素呼気試験"){
        record.特記事項_尿素呼気試験.value = ['当日朝絶食で来院ください。水・お茶は飲んでOK。'];
      }

  		    //実施できなかったことをタイトルへ反映
      var valStatus = "";
      //結果も「実施できなかった」も入っていなければ、実施予定で結果待ち
      if((boolKensa1 && !record.検査結果.value && !record.検査結果_コロナインフル同時検査.value) || ((boolKensa2 || boolIC) && !record.実施状況.value)){valStatus = "実施予定・結果待ち";}
      if(boolKensa1 && boolMijisshi){valStatus = "実施できなかった";}
      if(boolKensa2 && record.実施状況.value === "拒否"){valStatus = "拒否";}
      if(boolKensa2 && record.実施状況.value === "実施できなかった" ){valStatus = "実施できなかった";}
      if(record.実施状況.value === "電話が繋がらなかった" && record.アポの取り直し.value.length === 0){valStatus = "要：再アポ";}
      if(record.check_cost.value.length){valStatus = "コスト入力済";}
      if(boolVaccine){valStatus = "接種";}

      //タイトルを生成
      let valTitle = "";
      if(record.Name_Kanji_Cor.value){
        if(record.開始時刻.value){//時刻があるものはタイトルの冒頭に代入
          valTitle = record.開始時刻.value + " ";
        }
        valTitle = valTitle + record.Name_Kanji_Cor.value + ' [' + record.検査項目1.value +']';
        if(valStatus !==""){
          valTitle = valTitle + ' (' + valStatus + ')';
        }
        record.タイトル.value = valTitle;
      }
      record.Status1.value = valStatus;

      //項目がICで、Drが編集したときのみの設定
  		if (record.検査項目1.value==="IC" && (User.name === "東　大里" || User.name === "東　忠里" || User.name === "外来クラーク" || User.name === "山崎　照夫" || User.name === "D&Dシステム開発部")){
        //ICのとき、医師だけが見える項目
  		  kintone.mobile.app.record.setFieldShown('IC後フィードバック', true);
  		  kintone.mobile.app.record.setFieldShown('ShijiDr', true);
  //		  kintone.mobile.app.record.setFieldShown('実施状況', true);
        //"担当した医師(ShijiDr)"にユーザー名を代入(ただし、既に代入されていたらそのまま)
        if(event.record.ShijiDr.value.length === 0){
          event.record.ShijiDr.value = [{code: User.code}];
        }
  		}

      //入力されていればエラー解除
      if(record.Name_Kanji_Cor.value){
        record.Name_Kanji_Cor.error = null;
      }



      return event;
    
  }

  function hideSpace(scean){
    //スペースの非表示
    //印刷画面のときのみ非表示する項目：ドロップダウンを生成するスペースとデータをゲットするスペースは、create.showのときは必要なので印刷画面のときのみ非表示
    if(scean === "printShow"){
      var elSpace1 = kintone.mobile.app.record.getSpaceElement('Dropdown_Space1');
      elSpace1.parentNode.parentNode.style.display = 'none';
      var elSpace2 = kintone.mobile.app.record.getSpaceElement('Dropdown_Space2');
      elSpace2.parentNode.parentNode.style.display = 'none';
      var elSpace3 = kintone.mobile.app.record.getSpaceElement('Get_Button_space');
      elSpace3.parentNode.parentNode.style.display = 'none';

      //DOMで罫線を非表示
      $('.control-hr-field-gaia').hide();
    }

    //新規作成モードのときのみ非表示にする項目：create.showのときは、前の画面に戻るボタン用のスペースは不要
    if(scean === "createShow"){
      var elSpace1 = kintone.mobile.app.record.getSpaceElement('return_space');
      elSpace1.parentNode.parentNode.style.display = 'none';
    }

    //~~~以下はシーンによらず実行する。~~~
    //DOMでラベルを非表示
    $('.control-value-label-gaia').hide();
    
    //QRを表示したいときは、以下を削除
        var elSpace4 = kintone.mobile.app.record.getSpaceElement('QR_space');
        elSpace4.parentNode.parentNode.style.display = 'none';
    //エコーのQRを表示したいときは、以下を削除
        var elSpace5 = kintone.mobile.app.record.getSpaceElement('qr_space_1');
        elSpace5.parentNode.parentNode.style.display = 'none';
        var elSpace6 = kintone.mobile.app.record.getSpaceElement('qr_space_2');
        elSpace6.parentNode.parentNode.style.display = 'none';
        var elSpace7 = kintone.mobile.app.record.getSpaceElement('qr_space_3');
        elSpace7.parentNode.parentNode.style.display = 'none';
        var elSpace8 = kintone.mobile.app.record.getSpaceElement('qr_space_4');
        elSpace8.parentNode.parentNode.style.display = 'none';
        var elSpace5 = kintone.mobile.app.record.getSpaceElement('QR_text_1');
        elSpace5.parentNode.parentNode.style.display = 'none';
        var elSpace6 = kintone.mobile.app.record.getSpaceElement('QR_text_2');
        elSpace6.parentNode.parentNode.style.display = 'none';
        var elSpace7 = kintone.mobile.app.record.getSpaceElement('QR_text_3');
        elSpace7.parentNode.parentNode.style.display = 'none';
        var elSpace8 = kintone.mobile.app.record.getSpaceElement('QR_text_4');
        elSpace8.parentNode.parentNode.style.display = 'none';
  }

  //外来or入院の選択肢によって表示項目を選択する部分はfunctionにする。
  function gairai_nyuin_fieldShow(event){
    let record =event.record;
    if(record.外来or入院.value === "外来"){
        console.log("外来患者");
        //表示項目
        gairaiModelist.forEach((item,i)=>{
          kintone.mobile.app.record.setFieldShown(item, true);
        });
      }else if(record.外来or入院.value === "入院"){
      //単品モード
        console.log("入院患者");
        //表示項目
        nyuinModelist.forEach((item,i)=>{
          kintone.mobile.app.record.setFieldShown(item, true);
        });
      }

      //選択したらdisableにする
      record.外来or入院.disabled = true;


    return event;

  }

  //予約枠アプリの情報をGETして予約枠リストを表示し、開始(終了)する時刻を選択する関数
  async function getYoyakulist(event){
    var record = event.record;

//      console.log(boolYoyaku1(event));

    //開始時刻は一旦リセットしておく(予約枠のバグ防止)→change.開始時刻で走らせるとこれがあるとむしろリセットされてしまう。予約関係の場合は開始時刻はdisabledのままなのでこのリセット作業は無しで良いかも。
//    record.開始時刻.value = "";
//    record.終了時刻.value = "";

    try{


      //予約枠制御項目以外はreturnで抜ける。としてしまうと、他で検査項目1のイベントハンドラ使ってるところが通らなくなる。
      //if(!boolYoyaku1(event)){return;}
      //よって、予約枠のときだけ以下を実行する、に書き換える。

      //実施日が選択されて数値があったらGET
      if(boolYoyaku1(event) && record.実施日.value ){

        //====予約枠アプリから記録をGETする。====
        var paramsYoyaku = {
          'app':MyNamespace.yoyakuwaku_appID,
          'query': '作成モード in ("予定枠レコードを1つ作成") and 日付 = "' + record.実施日.value + '" and 項目 in ("' + record.検査項目1.value + '")',
          'fields': getYoyakuRec
        };


        //kintone.proxy(kintone.api.url('/k/v1/records.json', true)+"?app130&query", 'GET',header, paramsYoyaku, function(resp,status,headers){
        const resp = await kintone.api(kintone.api.url('/k/v1/records.json', true), 'GET', paramsYoyaku);
//          let record = kintone.mobile.app.record.get();
          console.log("respの中身:",resp);
          //console.log(resp.records[0].予約枠.value);

          //予約枠に何も入っていなければアラート出す抜ける
          if(resp.records.length === 0 || resp.records[0].全体の予約率.value==="100"){
            alert("その日は予約枠が空いていません。\n 別の日を選択してください。");
            //既に予約枠が定義されていたら消す
            if (document.getElementById('user-js-Dropdown_Space2').querySelectorAll('.kuc-dropdown-1-17-0__group').length >= 1) {
              var removeObj = document.getElementById('user-js-Dropdown_Space2');
              removeObj.removeChild(removeObj.childNodes.item(0));  
            }
            return;
          }

          var resp2 = resp.records[0].予約枠.value;  //配列で帰ってきてるので、0番目のレコードの予約枠テーブル部分だけ抽出
          var itemList2 = [];


          //テーブル内を選択肢として抽出、ただし、大腸カメラを続けて作るときは連続して次の枠にも空きがあるときだけ~~~~~
          if(record.胃_大腸カメラ.value ==="大腸カメラも続けて予約"){
            for(let i=0; i<resp2.length -1 ;i++){
              if ((resp2[i].value.予約数.value !== resp2[i].value.定員.value) && (resp2[i+1].value.予約数.value !== resp2[i+1].value.定員.value)){
                itemList2.push({value: resp2[i].value.開始時刻.value + "~" + resp2[i].value.終了時刻.value + "　残り枠：" + Number(resp2[i].value.定員.value - resp2[i].value.予約数.value)});
              }
            }
          }
          else{
            resp2.forEach((item,i)=>{
              if (resp2[i].value.予約数.value !== resp2[i].value.定員.value){
                itemList2.push({value: resp2[i].value.開始時刻.value + "~" + resp2[i].value.終了時刻.value + "　残り枠：" + Number(resp2[i].value.定員.value - resp2[i].value.予約数.value)});
              }
            });
          }

          const spDropdown2 = kintone.mobile.app.record.getSpaceElement("Dropdown_Space2");
          const drKeyname2 = new Kuc.Dropdown({
            label: "予約枠",
            requireIcon: "false",
            items: itemList2,
            visible: true,
            disabled: false
          });
          console.log("drkeyname2",drKeyname2);
    //          console.log(itemList);




          //選択した後の動作
          drKeyname2.addEventListener('change', event => {
            let record = kintone.mobile.app.record.get();
            record.record.予約枠ID.value = resp.records[0].$id.value;//予約枠IDを転記
            record.record.開始時刻.value = drKeyname2.value.slice(0,5);
            record.record.終了時刻.value = drKeyname2.value.slice(6,11);
            kintone.mobile.app.record.set(record);
          });


          if(resp.records.length ===0){
            //予約枠が存在しない時は、alertを出して、予約枠の選択肢を消す
            alert("予約枠が設定されていません");
          }else{
            //予約枠が存在する時だけappendする。ただし、予約枠アプリからのアクションの時には、患者情報の取り込みが終わるまでappendしない。
            if(record.Name_Kanji_Cor.value){
              await spDropdown2.appendChild(drKeyname2);
            }
          }

          //増殖バグを防ぐ。予約枠がない時は選択肢を消すGETの外でこれをやっても同期的でないせいでうまく消えないときがあった。
          if (document.getElementById('user-js-Dropdown_Space2').querySelectorAll('.kuc-dropdown-1-17-0__group').length >= 2) {
            let removeObj = document.getElementById('user-js-Dropdown_Space2');
            removeObj.removeChild(removeObj.childNodes.item(0));
          }
      }

    return event;      
    } catch (e) {
      // パラメータが間違っているなどAPI実行時にエラーが発生した場合
      alert(e.message);
      return event;
    }



  }

  //予約枠アプリの情報をgetして予約数を変更してputする関数。calcがaddなら1追加、substractなら1減少
  function putyoyakuwaku(event, calc){
    let record = event.record;
    var paramsYoyaku2 = {
          'app':MyNamespace.yoyakuwaku_appID,
          'id':record.予約枠ID.value,
//          'query': '日付 = "' + record.実施日.value + '" and 項目 in ("' + record.検査項目1.value + '")',
          'fields': getYoyakuRec
        };

    return kintone.api(kintone.api.url('/k/v1/record.json', true), 'GET', paramsYoyaku2).then(function(resp){
//      let record = kintone.mobile.app.record.get();
      var yoyakuwakuTableVal = resp.record.予約枠.value;
      console.log("予約枠テーブルの中身:",yoyakuwakuTableVal);

      let yoyakuwakuIndex = yoyakuwakuTableVal.map((item,index) => item.value.開始時刻.value === record.開始時刻.value ? index : '').filter(String);
      //var yoyakuwakutableID = yoyakuwakuTableVal[yoyakuwakuIndex].id;//今はテーブル内の行のIDを使ってない
      let yoyakunNum_old = yoyakuwakuTableVal[yoyakuwakuIndex].value.予約数.value;
      let yoyakuNum_new;
      if(calc === "add"){
        //予約数を追加する
        yoyakuNum_new = Number(yoyakunNum_old) + 1 ;
      }else if(calc === "substract"){
        //予約数を減らす
        yoyakuNum_new = Number(yoyakunNum_old) - 1 ;
      }
      let yoyakuRatio_new = yoyakuNum_new / yoyakuwakuTableVal[yoyakuwakuIndex].value.定員.value ;      

//PUTするテーブルデータの中で変更したい値を代入する。
      yoyakuwakuTableVal[yoyakuwakuIndex].value.予約数.value = yoyakuNum_new;
      yoyakuwakuTableVal[yoyakuwakuIndex].value.予約率.value = yoyakuRatio_new;
//      console.log(yoyakuwakuTableVal[yoyakuwakuIndex].value.予約数.value);

     //~~~~胃・大腸カメラの場合、 2つめの検査の予約枠テーブルの行を検索して、予約数を変更。ただし、このとき"subtract"のときの処理もやってしまうと予約数を減らしすぎてしまうので"add"のみ処理~~~~
     if(record.胃_大腸カメラ.value==="大腸カメラも続けて予約" && calc === "add"){
      //次の枠（大腸カメラ）の開始時間は今のレコード（胃カメラ）の終了時刻を入れて指定する
      let yoyakuwakuIndex2 = yoyakuwakuTableVal.map((item,index) => item.value.開始時刻.value === record.終了時刻.value ? index : '').filter(String);
      let yoyakunNum_old2 = yoyakuwakuTableVal[yoyakuwakuIndex2].value.予約数.value;
      let yoyakuNum_new2;
      //予約数を追加する
      yoyakuNum_new2 = Number(yoyakunNum_old2) + 1 ;
      let yoyakuRatio_new2 = yoyakuNum_new2 / yoyakuwakuTableVal[yoyakuwakuIndex2].value.定員.value ;

      //PUTするテーブルデータの中で変更したい値を代入する。
      yoyakuwakuTableVal[yoyakuwakuIndex2].value.予約数.value = yoyakuNum_new2;
      yoyakuwakuTableVal[yoyakuwakuIndex2].value.予約率.value = yoyakuRatio_new2;
    }
    //~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

    /*====PUTのためのbody作成
テーブルの中を更新する場合にはidが必要で、他の行のid情報等も必要になるので、結構面倒・・・
少なくともGETしたオブジェクトをそのまま使って書き換えないと、どこかに格納するには情報が多いので、とりあえずはGET→PUTをするしかないかな・・・。
filter関数で、kintone.mobile.app.record.get().record.予約枠.value.find(item => item.id === '152241')とかfilterとかを使うのが一つの方法かな。
→kintone.mobile.app.record.get().record.予約枠.value.map((item,index) => item.id === '154471' ? index : '').filter(String)として、
該当するテーブル内のindexを表示し、そのテーブルの値を変更するように書けば良い。
======================*/
      let body = {
        "app":MyNamespace.yoyakuwaku_appID,
        "id":record.予約枠ID.value,//該当する予定枠アプリのID
        "record":{
          "予約枠":{
            "value": yoyakuwakuTableVal
          }
        }
      };//まずは個別に定義せざるを得ないものだけで配列(body)をつくる。

let header = {"X-Cybozu-API-Token": MyNamespace.yoyakuwaku_APItoken,
            'Content-Type': 'application/json'};

//      kintone.proxy(kintone.api.url('/k/v1/records.json', true)+"?app130&query", 'GET',header, paramsYoyaku, function(resp,status,headers){
      return kintone.proxy(kintone.api.url('/k/v1/record', true), 'PUT', header,body);
//      return kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', body);
    }).then(function(resp2){
      console.log("PUT成功");//このタイミングだと見えない。。。
//      return event;//successのときに実行してるから、値は変更できないわ・・・
//      alert("PUT成功");
/*    }, function(error){
      alert('PUT NG');
      console.log(error);*/
    });

  }

  //美容契約内容アプリの情報をgetして過去の予約回数を変更してputする関数。calcがaddなら1追加、substractなら1減少
  function putContractNum(event, calc){
    let record = event.record;
    var paramsContract = {
          'app':MyNamespace.biyou_appID,
          'id':record.Contract_ID.value,
  //          'query': '日付 = "' + record.実施日.value + '" and 項目 in ("' + record.検査項目1.value + '")',
          'fields': ["$id","Number_of_reservation","Contract_Title"]
        };

    return kintone.api(kintone.api.url('/k/v1/record.json', true), 'GET', paramsContract).then(function(resp){
      console.log(resp.record);
      var reservationNum_new;
      if(calc === "add"){
        reservationNum_new = Number(resp.record.Number_of_reservation.value) + 1 ;
      }else if(calc === "substract"){
        reservationNum_new = Number(resp.record.Number_of_reservation.value) - 1 ;
      }

      let putContractbody = {
        "app":MyNamespace.biyou_appID,
        "id":record.Contract_ID.value,//該当する契約アプリのID
        "record":{
          "Number_of_reservation":{
            "value": reservationNum_new
          }
        }
      };
      return kintone.api(kintone.api.url('/k/v1/record.json', true), 'PUT', putContractbody) 
    }).then(function(resp2){
      console.log("PUT成功");//このタイミングだと見えない。。。
    });

  }
  
  //一括モードでリスト内に検査予定日を入れたものは、POSTしてレコードを作成
  function postIkkatsu(event){
    var record = event.record;
    var bodyPOST ={
      'app': kintone.mobile.app.getId(),
      'records': []
    };//まずはbodyを定義

    record.検査リスト.value.forEach((item, i)=>{
      if(record.検査リスト.value[i].value["検査追加日_list"].value){
        //タイトル作成
        var valStatus = "";
        var valTitle = "";
        //結果も「実施できなかった」も入っていなければ、実施予定で結果待ち
        if(!record.検査リスト.value[i].value['検査結果_list'].value){valStatus = "実施予定・結果待ち";}
        if(record.検査リスト.value[i].value['検査結果_list'].value === '実施できなかった'){valStatus = "実施できなかった";}
        if(record.検査項目_一括.value === "コロナ_ワクチン1回目" || record.検査項目_一括.value === "コロナ_ワクチン2回目" || record.検査項目1.value === "コロナ_ワクチン3回目"){valStatus = "接種";}
        //検査結果が一覧で定義されているかどうかに関わらず、ポータブルレントゲンは実施ステータス不要（valStatusを空白）とする。
        if(record.検査項目_一括.value === "ポータブルレントゲン"){valStatus = "";}

        valTitle = record.検査リスト.value[i].value['氏名_list'].value + ' [' + record.検査項目_一括.value +']';
          if(valStatus !==""){
            valTitle = valTitle + ' (' + valStatus + ')';
          }


        bodyPOST.records.push({
          '実施日':{
            "value": record.検査リスト.value[i].value.検査追加日_list.value
          },
          'IDルックアップ':{
            "value": record.検査リスト.value[i].value.入退院アプリID_list.value
          },
          "ID_Cor": {
              "value": record.検査リスト.value[i].value.患者ID_list.value
          },
          "Name_Kanji_Cor": {
              "value": record.検査リスト.value[i].value.氏名_list.value
          },
          "Name_Kana_Cor": {
              "value": record.検査リスト.value[i].value.カナ_list.value
          },
          "Sex_Cor": {
              "value": record.検査リスト.value[i].value.性別_list.value
          },
          "BirthDay_Cor": {
              "value": record.検査リスト.value[i].value.生年月日_list.value
          },
          "Age_Cor2": {
              "value": record.検査リスト.value[i].value.年齢_list.value
          },
          '検査項目1':{
            "value": record.検査項目_一括.value
          },
          '検査結果':{
            "value": record.検査リスト.value[i].value["検査結果_list"].value
          },
          'タイトル':{
            "value": valTitle
          },
          'Status1':{
            "value": valStatus
          },
          '外来or入院':{
            "value": "入院"
          }
        });




      }
    });

    return kintone.api(kintone.api.url('/k/v1/records.json', true), 'POST', bodyPOST).then(function(resp) {
      alert("レコードを作成しました");
      console.log(resp);
    }).catch(function(error) {
      alert("レコードを作成失敗");
      console.log(error);
    });
  }

  //概要の中身gaiyouvalを生成
  let weekVal;
  let gaiyouTitle;
  let gaiyouVal;
  function makeGaiyouval(event, condition){
    var record = event.record;
  //値のリセット
  weekVal = "";
  gaiyouTitle ="";
  gaiyouVal = "";

    weekVal = luxon.DateTime.fromISO(record.実施日.value).setLocale('ja').weekdayShort;//曜日
    gaiyouTitle = " " + record.検査項目1.value;//
    if(record.作成モード.value === "レコードを1つ作成" && record.外来or入院.value){
      gaiyouTitle += "(" + record.外来or入院.value + ")";
    }

    gaiyouTitle +=  "　予約表";
    gaiyouVal +=  " 　予約日：" + record.実施日.value.replace(/-/g, '/') + " (" + weekVal + ")";



      if(record.開始時刻.value){
        gaiyouVal += "\n 予約時間：" + record.開始時刻.value;
      }
//      if(record.終了時刻.value){
//        gaiyouVal += " ~ " + record.終了時刻.value;
//      }//終了時刻があれば終了時刻
      if(record.ID_Cor.value){
        gaiyouVal += "\n 患者番号：" + zeroPadding(record.ID_Cor.value, 6);
      }
      if(record.Name_Kana_Cor.value){
        gaiyouVal += "\n カナ氏名：" + record.Name_Kana_Cor.value;
      }
      if(record.Name_Kanji_Cor.value){
        gaiyouVal += "\n 漢字氏名：" + record.Name_Kanji_Cor.value + " 様";
      }
      if(record.BirthDay_Cor.value){
        gaiyouVal += "\n 生年月日：" + record.BirthDay_Cor.value.replace(/-/g, '/');
        if(record.Age_Cor2.value){
          gaiyouVal += "（" + record.Age_Cor2.value + " 歳）";
        }
      }


      console.log("NoDupKoumoku", NoDupKoumoku);//
      NoDupKoumoku.forEach((item)=>{
        if(record[item].value){
          gaiyouVal += "\n 　　内容：" + record[item].value;
          record.内容.value = record[item].value;//"内容"フィールドに各種項目の中身を転写する。
        }
      });

      //前日入院か当日入院フィールドが入っていれば、それを転写
      if(record.Zenjitsu1.value){
        gaiyouVal += " (" + record.Zenjitsu1.value + ")";
      }

    return event;
  }

  //胃カメラに続けて大腸カメラを同時にレコードを作成する関数、
  function postNextrecord (event) {
    var record = event.record;

    let gaiyouTitle = " 上下部内視鏡検査　予約表";//予約表のタイトル
    let weekVal = luxon.DateTime.fromISO(record.実施日.value).setLocale('ja').weekdayShort;//実施日の曜日

    //postするレコードの概要やタイトル等を生成する。【注！】次のレコードのタイトルに入れる開始時刻は現れコードの終了時刻を入れる。~~~~~~
    let yoteiTitle2 = record.終了時刻.value +record.Name_Kanji_Cor.value + ' [上下部内視鏡検査]';
    let gaiyouVal = " 　予約日：" + record.実施日.value; + " (" + weekVal + ")";//予約表の概要欄
    gaiyouVal += "\n 予約時間：" + record.終了時刻.value;

    if(record.ID_Cor.value){
      gaiyouVal += "\n 患者番号：" + zeroPadding(record.ID_Cor.value, 6);
    }
    if(record.Name_Kana_Cor.value){
      gaiyouVal += "\n カナ氏名：" + record.Name_Kana_Cor.value;
    }
    if(record.Name_Kanji_Cor.value){
      gaiyouVal += "\n 漢字氏名：" + record.Name_Kanji_Cor.value + " 様";
    }
    if(record.BirthDay_Cor.value){
      gaiyouVal += "\n 生年月日：" + record.BirthDay_Cor.value.replace(/-/g, '/');
      if(record.Age_Cor2.value){
        gaiyouVal += "（" + record.Age_Cor2.value + " 歳）";
      }
    }
    gaiyouVal += "\n 　　内容：" + "大腸カメラ";//次のレコードはここが違う



    let postNext_body = {
      'app': kintone.mobile.app.getId(),
      'record': {
        "実施日": {
            "value": record.実施日.value
        },
        "作成モード": {
            "value": "レコードを1つ作成"
        },
        "IDルックアップ": {
            "value": record.IDルックアップ.value
        },
        "IDルックアップ_外来用": {
            "value": record.IDルックアップ_外来用.value
        },
        "ID_Cor": {
            "value": record.ID_Cor.value
        },
        "Name_Kanji_Cor": {
            "value": record.Name_Kanji_Cor.value
        },
        "Name_Kana_Cor": {
            "value": record.Name_Kana_Cor.value
        },
        "Sex_Cor": {
            "value": record.Sex_Cor.value
        },
        "BirthDay_Cor": {
            "value": record.BirthDay_Cor.value
        },
        "Age_Cor2": {
            "value": record.Age_Cor2.value
        },
        "検査項目1": {
            "value": "上下部内視鏡検査"
        },
        "予約表タイトル1": {
            "value": gaiyouTitle
        },
        "予約表タイトル2": {
            "value": gaiyouTitle
        },
        "予約枠ID": {
            "value": record.予約枠ID.value
        },
        "外来or入院": {
            "value": record.外来or入院.value
        },
        "タイトル": {
            "value": yoteiTitle2
        },
        "開始時刻": {
            "value": record.終了時刻.value
        },//終了時刻はひとまず空白で
        "概要": {
            "value": gaiyouVal
        },
        "概要_2": {
            "value": gaiyouVal
        },
        "内視鏡の項目": {
            "value": "大腸カメラ"//次のレコードはこの部分が大腸カメラになる
        },
        "内容": {
            "value": "大腸カメラ"//次のレコードはこの部分が大腸カメラになる
        },
        "特記事項_印刷用1": {
            "value": record.特記事項_印刷用1.value
        },
        "特記事項_印刷用2": {
            "value": record.特記事項_印刷用2.value
        }
      }
    };

    console.log("postNext_body: ",postNext_body)
    kintone.api(kintone.api.url('/k/v1/record.json', true), 'POST', postNext_body, function(resp_nextrecord) {
      // success
      console.log(resp_nextrecord);
    }, function(error) {
      // error
      console.log(error);
    });

  }



//~~~~~QRコードの生成と画像保存~~~~~
  //QRコード生成function, optionは、内視鏡かエコーか。
  function makeQR(event, option){
      let record = event.record;
      //カナに何も入っていなかったらエラーが出るだけでQRを作る意味がないのでreturnで抜ける
      if(!record.Name_Kana_Cor.value){
        return;
      }

      //配列でカナを姓と名に分けて、ローマ字に変換する (Henry導入後は分割するのは半角スペースでorcaは全角スペースだった)
      let kana_Arr = [];
    
//      console.log("カナ", record.Name_Kana_Cor.value.indexOf('　'));
      if(record.Name_Kana_Cor.value.indexOf('　') > 0){
       kana_Arr = record.Name_Kana_Cor.value.split('　');
      }else{
        kana_Arr = record.Name_Kana_Cor.value.split(' ');
      }
      
//      console.log("カナ", kana_Arr);
      kana_Arr[0] = kanaToRoman(kana_Arr[0], "hepburn");
      kana_Arr[1] = kanaToRoman(kana_Arr[1], "hepburn");

      //性別を変換
      let Sex_qr = '';
      if(record.Sex_Cor.value === '男'){
        Sex_qr = 'm';
      }else if(record.Sex_Cor.value === '女'){
        Sex_qr = 'f';
      }
      let B_Day_qr = record.BirthDay_Cor.value.replace('-','').replace('-','');    //生年月日は「-」をなくす。

      //QRコードに表示する文字列を検査（装置）に合わせたフォームで作成
      let qrText = '';
      if(record.検査項目1.value === "上下部内視鏡検査"){
        qrText = record.ID_Cor.value + ',' + kana_Arr[0] + ' ' + kana_Arr[1] + ',' + Sex_qr + B_Day_qr;//内視鏡
        $('#user-js-QR_space').qrcode({text:qrText});//そのまま出力
      }else if(record.検査項目1.value === "各種超音波外来" || record.検査項目1.value === "心臓超音波外来"){
        kana_Arr[0] = kana_Arr[0].replace('nn','n').toUpperCase();//エコーの場合は、大文字に変換+「ん」の変換
        kana_Arr[1] = kana_Arr[1].replace('nn','n').toUpperCase();
        if(option === "echo0"){
          qrText = kana_Arr[0] + '\r\n' + kana_Arr[1] + '\r\n' + '\r\n' + record.ID_Cor.value + '\r\n' + B_Day_qr;//エコー（旧機種）
          $('#user-js-QR_space').qrcode({text:qrText});//そのまま出力
        }
        if(option === "echo1"){
          qrText = zeroPadding(record.ID_Cor.value, 6);//エコー（新機種1-ID）
          $('#user-js-qr_space_1').qrcode({text:qrText});//そのまま出力
          var qrTextSp1 = kintone.mobile.app.record.getSpaceElement('QR_text_1');
          qrTextSp1.innerHTML = qrText;
          qrTextSp1.style.width = '200px';
          qrTextSp1.style.textAlign = 'center';
        }
        if(option === "echo2"){
          qrText = kana_Arr[1] + '\r\n';//エコー（新機種-Last Name）
          $('#user-js-qr_space_2').qrcode({text:qrText});//そのまま出力
          var qrTextSp2 = kintone.mobile.app.record.getSpaceElement('QR_text_2');
          qrTextSp2.innerHTML = qrText;
          qrTextSp2.style.width = '200px';
          qrTextSp2.style.textAlign = 'center';
        }
        if(option === "echo3"){
          qrText = kana_Arr[0] + '\r\n' + '\r\n';//エコー（新機種-First Name）
          $('#user-js-qr_space_3').qrcode({text:qrText});//そのまま出力
          var qrTextSp3 = kintone.mobile.app.record.getSpaceElement('QR_text_3');
          qrTextSp3.innerHTML = qrText;
          qrTextSp3.style.width = '200px';
          qrTextSp3.style.textAlign = 'center';
        }
        if(option === "echo4"){
          qrText = record.BirthDay_Cor.value.replace(/-/g, '/');//エコー（新機種-Day of Birth）
          $('#user-js-qr_space_4').qrcode({text:qrText});//そのまま出力
          var qrTextSp4 = kintone.mobile.app.record.getSpaceElement('QR_text_4');
          qrTextSp4.innerHTML = qrText;
          qrTextSp4.style.width = '200px';
          qrTextSp4.style.textAlign = 'center';
        }

      console.log("QRコードの文字列：",qrText);
    }
  }
  // canvas上のイメージを保存
  function saveCanvas(){
  	//ファイルタイプとファイル名を指定
  	var imageType = 'image/png';
  	var fileName = 'qrcode.png';

  	//特定のIDが付与された要素を変数にセット
  //	var canvas = document.getElementById('user-js-QR_space');
    var canvas = document.getElementsByTagName("canvas");

  	// base64エンコードされたデータを取得 「data:image/png;base64,iVBORw0k～」
  	var base64 = canvas[0].toDataURL(imageType);

  	// base64データをblobに変換
  	var blob = Base64toBlob(base64);

  	// blobデータをa要素を使ってダウンロード
  	saveQRimage(blob, fileName);
  }

  // Base64データをBlobデータに変換
  function Base64toBlob(base64){
  	// カンマで分割して以下のようにデータを分ける
  	// tmp[0] : データ形式（data:image/png;base64）
  	// tmp[1] : base64データ（iVBORw0k～）
  	var tmp = base64.split(',');
  	// base64データの文字列をデコード
  	var data = atob(tmp[1]);
  	// tmp[0]の文字列（data:image/png;base64）からコンテンツタイプ（image/png）部分を取得
  	var mime = tmp[0].split(':')[1].split(';')[0];
  	//  1文字ごとにUTF-16コードを表す 0から65535 の整数を取得
  	var buf = new Uint8Array(data.length);
  	for (var i = 0; i < data.length; i++) {
  		buf[i] = data.charCodeAt(i);
  	}
  	// blobデータを作成
  	var blob = new Blob([buf], { type: mime });
  	return blob;
  }

    //画像を保存
  function saveQRimage(blob, filename){
      // FormDataにファイルを格納
      var formData = new FormData();
      formData.append('__REQUEST_TOKEN__', kintone.getRequestToken());
      formData.append('file', blob, filename);
      // Copyクリップボードにコピーしました


       var xmlHttp = new XMLHttpRequest();
       var key;
       xmlHttp.open('POST', kintone.api.url('/k/v1/file', true), false);
       xmlHttp.setRequestHeader('X-Requested-With', 'XMLHttpRequest');
       xmlHttp.onload = function() {
         if (xmlHttp.status === 200) {
           key = JSON.parse(xmlHttp.responseText).fileKey;
           console.log("key:",key);
           // アップロードしたファイルとレコードを関連付けする処理に続く
         }
       };
       xmlHttp.send(formData);


       var json = {
        app: kintone.mobile.app.getId(),
        id: kintone.mobile.app.record.getId(),
        record: {
          QR_image: {
            value: [{fileKey: key}]
          }
        }
      };
      kintone.api(kintone.api.url('/k/v1/record', true), 'PUT', json);
    }
//~~~~~~~~~~~fieldshow設定を行う各種changeイベント（create.showはモード選択からなので別）~~~~~
  let events_fieldshow = [
    'mobile.app.record.edit.show',
    'mobile.app.record.create.submit',
    'mobile.app.record.edit.submit',
    'mobile.app.record.index.edit.show',
    'mobile.app.record.index.edit.submit']
    
  const eventFields = ['Name_Kanji_Cor','検査項目1','検査項目_一括','健診の項目','実施状況','実施日','開始時刻',
    '検査結果','検査結果_コロナインフル同時検査','check_cost','アポの取り直し','予約枠ID',
    '外来診察の項目','CTの項目','超音波の項目','超音波の項目','内視鏡の項目','健診の項目','胃_大腸カメラ',
    '正幸会健診の項目','ベネフィットワンの項目','ウェルネスの項目','イーウェルの項目','門真市の項目'] //'カナ検索',//ルックアップフィールドはchangeの対象外
  eventFields.forEach((item) => {
    events_fieldshow.push('mobile.app.record.create.change.' + item);
    events_fieldshow.push('mobile.app.record.edit.change.' + item);
  });

  kintone.events.on(events_fieldshow, fieldShow);


  //detailモードでは、単発か一括かで表示を変える
  kintone.events.on('mobile.app.record.detail.show', function(event) {
    let record = event.record;
    //一括モードのデータは編集ボタンを押せないようにする。
    //予約枠アプリと連動する項目も編集不可とする。
    if(record.作成モード.value === '一括作成 (ノルマ確認)'){// || boolYoyaku1(event)){
        if(isMobile(event.type)) {
        // モバイル版の処理
        	    document.getElementsByClassName('gaia-mobile-v2-app-record-showtoolbar-editrecord-border')[0].style.display = 'none'; //モバイル版
        } else {
        // PC版の処理
             document.getElementsByClassName('gaia-argoui-app-menu-edit')[0].style.display = 'none'; //PC版
        }

    }
    


    //値のあるものだけ表示(配列はlengthをつけて別途消去)
    for ( var item in record ) {kintone.mobile.app.record.setFieldShown(item, Boolean(record[item].value));}
    arrayList.forEach((item,i)=>{kintone.mobile.app.record.setFieldShown(item, Boolean(record[item].value.length));});

    //その他非表示項目
    hideList.forEach((item,i)=>{kintone.mobile.app.record.setFieldShown(item,false);});

    //脱毛のときのみ表示する項目（自動計算をしている項目は勝手に1が入ってしまうので意図的に消す。）
    if(record.検査項目1.value !== "レーザー脱毛"){
      kintone.mobile.app.record.setFieldShown("Number_of_reservation_new",false);
    }

    //単体モード
    if(record.作成モード.value === 'レコードを1つ作成' || !record.作成モード.value){
      //検査リストも非表示
      kintone.mobile.app.record.setFieldShown('検査リスト', false);
      //内視鏡とエコーはQRコードを生成
      if(record.検査項目1.value === "上下部内視鏡検査"){
        makeQR(event, "camera");
        //QR画像を添付ファイルとして保存
//        saveCanvas();
      }else if(record.検査項目1.value === "各種超音波外来" || record.検査項目1.value === "心臓超音波外来"){
        makeQR(event, "echo0");//旧機種用のQRコード
        makeQR(event, "echo1");
        makeQR(event, "echo2");
        makeQR(event, "echo3");
        makeQR(event, "echo4");
        var qr_text_Fields = ["QR_text_1","QR_text_2","QR_text_3","QR_text_4"];
        qr_text_Fields.forEach((item,i)=>{
          kintone.mobile.app.record.setFieldShown(item,true);
        });
              //配列でカナを姓と名に分けて、ローマ字に変換する
//      let kana_Arr = record.Name_Kana_Cor.value.split('　');
//      kana_Arr[0] = kanaToRoman(kana_Arr[0], "hepburn");
//      kana_Arr[1] = kanaToRoman(kana_Arr[1], "hepburn");
//        $(kintone.mobile.app.record.getSpaceElement("barcode_space")).barcode(zeroPadding(record.ID_Cor.value, 6), "code128");
//        $(kintone.mobile.app.record.getSpaceElement("barcode_space_1")).barcode(zeroPadding(record.ID_Cor.value, 6), "code128");
//        $(kintone.mobile.app.record.getSpaceElement("barcode_space_2")).barcode(kana_Arr[1], "code128");
//        $(kintone.mobile.app.record.getSpaceElement("barcode_space_3")).barcode(kana_Arr[0], "code128");
//        $(kintone.mobile.app.record.getSpaceElement("barcode_space_4")).barcode(record.BirthDay_Cor.value.replace(/-/g, '/'), "code128");
//        $(kintone.mobile.app.record.getSpaceElement("barcode_space")).barcode("19800714", "code128");
//        saveCanvas();
      }

    }

    let eleTitle1 = kintone.mobile.app.record.getFieldElement('予約表タイトル1');
    eleTitle1.style.fontSize = '24px';
    eleTitle1.style.textAlign = 'center';

    let eleGaiyou = kintone.mobile.app.record.getFieldElement('概要');
    eleGaiyou.style.fontSize = '24px';
    let eleTokki1 = kintone.mobile.app.record.getFieldElement('特記事項_印刷用1');
    eleTokki1.style.fontSize = '24px';

    //印刷画面に遷移するボタンを作る===========
    var appID = kintone.mobile.app.getId();
    var printURL = slicedURL + appID + "/print?record=" + kintone.mobile.app.record.getId();
    var myPrintButton = document.createElement('button');
    myPrintButton.id = 'my-print-button';
    myPrintButton.innerText = '印刷:予約表';
//    myPrintButton.innerHTML = "<a href=" + printURL +" target='_blank'>" + "食札の確認(印刷)" + "</a>";//別タブで開くとき
    myPrintButton.innerHTML = "<a href=" + printURL +">" + "予約表を印刷" + "</a>";//同じタブで開く時

    if(!isMobile(event.type)) {
      //PC版のみ（モバイル版は印刷しない）
      kintone.mobile.app.record.getHeaderMenuSpaceElement().appendChild(myPrintButton);
    }




  });

  //新規作成時は、単発か一括かの選択肢だけ表示
  kintone.events.on('mobile.app.record.create.show', function(event) {
    let record = event.record;
    //QR用の余計なスペースを非表示
    if(!isMobile(event.type)) {
      hideSpace("createShow");
    }

    //~~全てのレコードを一旦消去して作成モードのみ表示~~
    for ( var item in record ) {
      kintone.mobile.app.record.setFieldShown(item, false);
     }
    kintone.mobile.app.record.setFieldShown('作成モード', true);
    //~~~~

    //編集禁止項目
    disableFields.forEach((item) =>{record[item].disabled = true;});

    //ルックアップの自動取得
    record.IDルックアップ.lookup = true;
    record.IDルックアップ_外来用.lookup = true;

    //create.showの段階でカナ検索に値がある時は、入退院アプリからアクションで作成される場合。（本当か？？）
    //このとき、必ず単品モードであり、自動ルックアップされるはずなので、次の項目も見せる。
    if(record.カナ検索.value){
      record.作成モード.value = "レコードを1つ作成";
      record.外来or入院.value = "入院患者";
  		kintone.mobile.app.record.setFieldShown('検査項目1', true);
    }
    //操作禁止項目
    let disabelFields = [
      'タイトル','Status1','回診時'
        ];
    disabelFields.forEach((item) =>{
      record[item].disabled = true;
    });

//予約枠アプリからの新規作成のときの設定
//      console.log("予約枠アプリからのアクションか:",(/app=130/).test(window.location.search));//クエリストリングに"app=130"という文字があるかどうかをtest関数を使って判定。
    let seiki_yoyaku = "app=" + MyNamespace.yoyakuwaku_appID //正規表現で検索する文字列
    let reg_yoyaku = new RegExp(seiki_yoyaku); //正規表現として機能するように定義
    if((reg_yoyaku).test(window.location.search)){
      record.作成モード.value = "レコードを1つ作成";
//  		kintone.mobile.app.record.setFieldShown('実施日', true);
    }

//入退院患者情報アプリからの新規作成のときの設定
//      console.log("入退院患者情報アプリからのアクションか:",(/app=50/).test(window.location.search));//クエリストリングに"app=50"という文字があるかどうかをtest関数を使って判定。
  let seiki_nyutaiin = "app=" + MyNamespace.nyutaiin_appID //正規表現で検索する文字列
  let reg_nyutaiin = new RegExp(seiki_nyutaiin); //正規表現として機能するように定義
  if((reg_nyutaiin).test(window.location.search)){
      record.作成モード.value = "レコードを1つ作成";
      record.外来or入院.value = "入院";
    }

    return event;

  });

//editモード
  kintone.events.on(['mobile.app.record.edit.show','mobile.app.record.index.edit.show'], function(event) {
    let record = event.record;

    record.IDルックアップ.lookup = true;
    record.IDルックアップ_外来用.lookup = true;

    //全てのレコードを一旦消去
    for ( var item in record ) {
      kintone.mobile.app.record.setFieldShown(item, false);
     }
     //モードによって表示を変える
    if(record.作成モード.value.indexOf('一括') > -1){
    //一括モード
      console.log('一括モード');
      listModelist.forEach((item,i)=>{kintone.mobile.app.record.setFieldShown(item, true);});
    }else{
    //単品モード(モードが見選択のものも単品モードのはず)
      console.log('単品モード');
    //外来か入院で表示する項目
      gairai_nyuin_fieldShow(event);

    }

    //条件ごとの表示設定を呼び出す
    fieldShow(event);

    //項目や時間は別で禁止できてるはず
    //操作禁止項目
      let disabelFields = [
        'タイトル','Status1'
      ];
      disabelFields.forEach((item) =>{
        record[item].disabled = true;
      });

    //予約枠に関係するものは実施日を変更できなくする。
    if(boolYoyaku1(event)){
      record.実施日.disabled = true;
    }


    return event;

  });


  //作成モードが変更になったら、それぞれのモードに入る
  kintone.events.on('mobile.app.record.create.change.作成モード', function(event) {
    let record = event.record;

    //値があるときだけ発動する。
    if(record.作成モード.value){
      if(record.作成モード.value.indexOf('一括') > -1){
      //一括モード
        console.log('一括モード');
        kintone.mobile.app.record.setFieldShown('並び順', true);
      }else{
        console.log('単品モード');
        kintone.mobile.app.record.setFieldShown('外来or入院', true);

      }
    }

    //選択したら選択ボタンをdisableにして、値が入ってたらエラーを消す
      record.作成モード.disabled = true;
      if(record.作成モード.value){record.作成モード.error = null;}

    return event;
  });

  //外来ならmeiboアプリから、入院なら入退院アプリから患者情報をルックアップするための窓を表示
  kintone.events.on('mobile.app.record.create.change.外来or入院', function(event) {
    let record = event.record;
    gairai_nyuin_fieldShow(event);

    if(record.外来or入院.value){record.外来or入院.error = null}
    return event;
  });

  //一括モードで並び順を選択したらGET
  kintone.events.on('mobile.app.record.create.change.並び順', function(event) {
    let record = event.record;
    let narabi = '';//並び順用の変数

    //値があるときだけ発動する。
    if(record.並び順.value){
      switch(record.並び順.value){
        case '患者名順':
          narabi = 'Name_Kana_Cor';
          break;
        case '入院日時順':
          narabi = 'InDay1';
          break;
        case '病室順':
          narabi = 'RoomNo_Cor';
          break;
      }
        //検査項目とリストだけ表示する。
        kintone.mobile.app.record.setFieldShown('検査項目_一括', true);
        kintone.mobile.app.record.setFieldShown('検査リスト', true);


        let disableList = [
          "カナ_list","入退院アプリID_list","入院日時_list","退院日時_list","生年月日_list","年齢_list","性別_list","患者ID_list","氏名_list","病室_list","検査日_list","検査結果_list"
            ];

        //GETするフィールドを指定
        let getRec = [
        "$id","Name_Kana_Cor","Sex_Cor","ステータス","ID_Cor","Name_Kanji_Cor","Age_Cor2","RoomNo_Cor","InDay1","OutDay1","BirthDay_Cor"
        ];

        //====入退院アプリから記録をGETする。====
        var params = {
          'app':MyNamespace.nyutaiin_appID,
          'query': 'ステータス in ("入院 (入院決定)") order by ' + narabi + ' asc',
//          'query': 'ステータス in ("入院 (入院決定)") order by Name_Kana_Cor asc',
          'fields': getRec
        };

        kintone.api(kintone.api.url('/k/v1/records.json', true), 'GET', params, function(resp){
          var record = kintone.mobile.app.record.get();
          console.log("respの中身:",resp);

          //===値を代入していく（検査日は空白）========
          resp.records.forEach((item, i) => {
      //      KanjaList = resp.records[i].$id.value; //ここはitemと書いても入ってくれないし[]で囲む形でないとだめ。

            record.record.検査リスト.value.push({
              value:{
                "入退院アプリID_list": {
                  value: resp.records[i].$id.value,
                  type: "NUMBER"
                },
                "入院日時_list": {
                  value: resp.records[i].InDay1.value,
                  type: "DATETIME"
                },
                "退院日時_list": {
                  value: resp.records[i].OutDay1.value,
                  type: "DATETIME"
                },
                "患者ID_list": {
                  value: resp.records[i].ID_Cor.value,
                  type: "NUMBER"
                },
                "病室_list": {
                  value: resp.records[i].RoomNo_Cor.value,
                  type: "NUMBER"
                },
                "氏名_list": {
                  value: resp.records[i].Name_Kanji_Cor.value,
                  type: "SINGLE_LINE_TEXT"
                },
                "カナ_list": {
                  value: resp.records[i].Name_Kana_Cor.value,
                  type: "SINGLE_LINE_TEXT"
                },
                "性別_list": {
                  value: resp.records[i].Sex_Cor.value,
                  type: "NUMBER"
                },
                "生年月日_list": {
                  value: resp.records[i].BirthDay_Cor.value,
                  type: "DATETIME"
                },
                "年齢_list": {
                  value: resp.records[i].Age_Cor2.value,
                  type: "NUMBER"
                },
                "検査日_list": {
                  value: "",
                  type: "MULTI_LINE_TEXT"
                },
                "検査追加日_list": {
                  value: "",
                  type: "DATETIME"
                },
                "検査結果_list": {
                  value: "",
                  type: "DROP_DOWN"
                }
              }
            });



          disableList.forEach((item2,j)=>{
            record.record.検査リスト.value[i+1].value[item2].disabled = true;//1行目があるので、行数に+1する。
          });

      //      console.log("患者リスト:", KanjaList);
          });

          //1行目が空だったら削除
          if (!record.record.検査リスト.value[0].value.氏名_list.value){
            record.record.検査リスト.value.splice(0, 1);
          }

    //上で設定した代入を実行
        kintone.mobile.app.record.set(record);
          console.log("GET 成功");

        }, function(error){
          alert('GET NG');
          console.log(error);
        });


      //選択したらdisabledにする。
      record.並び順.disabled = true;

    }

    return event;

  });

  //検査項目_一括を選んだら期間選択できるようにする。
  kintone.events.on(['mobile.app.record.create.change.検査項目_一括','mobile.app.record.create.change.期間2'], function(event) {
    let record = event.record;
    
    //検査項目が空白だったらここで抜ける
    if(!record.検査項目_一括.value){return;}

    //このときだけラベル「〜」を表示
    $('.control-value-label-gaia').show();

    listModelist.forEach((item,i)=>{kintone.mobile.app.record.setFieldShown(item, true);});

    //期間が入ってなかったらここで抜ける。
    if(!record.期間1.value && !record.期間2.value){return;}

        //====ここから下は検査日取り込みボタンの設定
        if(document.getElementById('GET_Button') !== null){return;}//増殖バグを防ぐ

        var myAddButton = document.createElement('button');
        myAddButton.id = 'GET_Button';
        myAddButton.innerText = '検査日をリストに表示';
  		  myAddButton.onclick = function() {
  			  var record = kintone.mobile.app.record.get().record;
  			  var kensaKomoku = record.検査項目_一括.value;

          //検査情報をGETする！
          var body = {
            'app':kintone.mobile.app.getId(),
            'query': '実施日 >= "' + record.期間1.value + '" and 実施日 <= "' + record.期間2.value + '"and 検査項目1 in ("' + kensaKomoku + '")',
            'fields': ["ID_Cor","Name_Kanji_Cor","検査項目1","実施日","IDルックアップ"]
          };
          kintone.api(kintone.api.url('/k/v1/records.json', true), 'GET', body, function(resp){
            var record = kintone.mobile.app.record.get();
    			  var PtID_list = "";//リスト内の患者ID
            var NyuutaiinID_list = "";//リスト内の入退院アプリID
    			  var respIndex = "";
            console.log("resp:",resp.records);
            //検査日リストのサブテーブル内で一致するものを検索していく
            record.record.検査リスト.value.forEach((item, i) =>{
              PtID_list = record.record.検査リスト.value[i].value.患者ID_list.value;
              NyuutaiinID_list = record.record.検査リスト.value[i].value.入退院アプリID_list.value;
              //検査日の値を一旦リセット
              record.record.検査リスト.value[i].value.検査日_list.value = "";
              //レスポンス配列の中で入退院アプリIDが一致するものを探す
              respIndex = resp.records.map((v,index) => (v.ID_Cor.value === PtID_list || v.IDルックアップ.value === NyuutaiinID_list) ? index:'').filter(String);//A?B:Cは三項演算子「''」で「:」以下(false時)を空にすることで値があるもの（数値(文字列)）が返されたときだけをフィルタリングできるようにしてる。
//              console.log("respIndex",respIndex);

              //一致したら検査日フィールドに代入
              if(respIndex.length > 0){
                respIndex.forEach((item,j) =>{
                  //複数個の検査レコードがあったら、日付を列挙する。（1個ならundefinedが表示されないようにそのまま代入）
                  if(record.record.検査リスト.value[i].value.検査日_list.value){
                   record.record.検査リスト.value[i].value.検査日_list.value = record.record.検査リスト.value[i].value.検査日_list.value + "," + resp.records[respIndex[j]].実施日.value;
                  }else{
                    record.record.検査リスト.value[i].value.検査日_list.value = resp.records[respIndex[j]].実施日.value;
                  }
                });
              }

              //検査結果を飛ばすような項目の時は結果を触れるようにする。
              record.record.検査リスト.value[i].value["検査結果_list"].disabled = !Boolean(record.record.検査項目_一括.value === "コロナ_PCR検査" || record.record.検査項目_一括.value === "コロナ_抗原検査" || record.record.検査項目_一括.value === "インフルエンザ_抗原検査"  || record.record.検査項目_一括.value === "コロナ・インフルエンザ_抗原同時検査");

            });

            kintone.mobile.app.record.set(record);
//            console.log("検査日取得成功");
            console.log("検査日取得成功, resp:",resp);

          }, function(error){
            alert('GET NG');
            console.log(error);
          });
    		};

      kintone.mobile.app.record.getSpaceElement('Get_Button_space').appendChild(myAddButton);


  });


//カナ検索でIDが取得したら、そのIDをIDルックアップフィールドに代入して自動実行。(editモードも)
  kintone.events.on(['mobile.app.record.create.change.入退院アプリID_Auto','mobile.app.record.edit.change.入退院アプリID_Auto'], function(event) {
    let record = event.record;
    record.IDルックアップ.value = record.入退院アプリID_Auto.value;
    record.IDルックアップ.lookup = true;//ルックアップの自動取得
    //ルックアップフィールドの値が空白ならクリア
    if(!record.IDルックアップ.value){record.IDルックアップ.lookup = 'CLEAR'}
    return event;
  });
//患者ID検索でIDが取得したら、そのIDをIDルックアップフィールドに代入して自動実行。(editモードも)
  kintone.events.on(['mobile.app.record.create.change.入退院アプリID_Auto_患者IDサーチ','mobile.app.record.edit.change.入退院アプリID_Auto_患者IDサーチ'], function(event) {
    let record = event.record;
    record.IDルックアップ.value = record.入退院アプリID_Auto_患者IDサーチ.value;
    record.IDルックアップ.lookup = true;//ルックアップの自動取得
    //ルックアップフィールドの値が空白ならクリア
    if(!record.IDルックアップ.value){record.IDルックアップ.lookup = 'CLEAR'}
    return event;
  });


//外来患者のときmeiboのIDをカナ検索ルックアップ。(editモードも)
  kintone.events.on(['mobile.app.record.create.change.meiboアプリID_Auto','mobile.app.record.edit.change.meiboアプリID_Auto'], function(event) {
    let record = event.record;
    record.IDルックアップ_外来用.value = record.meiboアプリID_Auto.value;
    record.IDルックアップ_外来用.lookup = true;//ルックアップの自動取得
    //ルックアップフィールドの値が空白ならクリア
    if(!record.IDルックアップ_外来用.value){record.IDルックアップ_外来用.lookup = 'CLEAR'}
    return event;
  });

//外来患者のときmeiboのIDを患者ID検索ルックアップ。(editモードも)
  kintone.events.on(['mobile.app.record.create.change.meiboアプリID_Auto_患者IDサーチ','mobile.app.record.edit.change.meiboアプリID_Auto_患者IDサーチ'], function(event) {
    let record = event.record;
    record.IDルックアップ_外来用.value = record.meiboアプリID_Auto_患者IDサーチ.value;
    record.IDルックアップ_外来用.lookup = true;//ルックアップの自動取得
    //ルックアップフィールドの値が空白ならクリア
    if(!record.IDルックアップ_外来用.value){record.IDルックアップ_外来用.lookup = 'CLEAR'}
    return event;
  });

//IDルックアップ_外来用で一旦別の枠に患者情報を入れて、それを正規の枠にそれぞれ代入。(どれから先にルックアップされるかわからないので、全部のイベントで実行)
  const Fields_PtInfo = [
    'Name_Kanji_Cor','Name_Kana_Cor','ID_Cor','Age_Cor2','Sex_Cor','BirthDay_Cor',
  ];//患者情報の一時保管フィールドから転記する患者基本情報のフィールド名

  let events_temp_Nyuin=[];//入院の一時保管フィールドのイベント（の器）
  let events_temp_Gairai=[];//外来の一時保管フィールドのイベント（の器）

  //患者情報の一時保管フィールドのイベント名を配列にしていく
  Fields_PtInfo.forEach((item) => {
    //入院のイベント
    events_temp_Nyuin.push('mobile.app.record.create.change.' + item + "_Nyuin");
    events_temp_Nyuin.push('mobile.app.record.edit.change.' + item + "_Nyuin");
    //外来のイベント
    events_temp_Gairai.push('mobile.app.record.create.change.' + item + "_Gairai");
    events_temp_Gairai.push('mobile.app.record.edit.change.' + item + "_Gairai");
  });

  //入院の一時保管フィールドがchangeしたらメインフィールドにコピーする（外来の一時保管が動いたときにも発動してはいけないので、イベントハンドラは分離）
  kintone.events.on(events_temp_Nyuin, function(event) {
    let record = event.record;
    //if(record.Name_Kanji_Cor_Gairai){
      Fields_PtInfo.forEach((item,i)=>{
        record[Fields_PtInfo[i]].value = record[Fields_PtInfo[i]+'_Nyuin'].value; //例：record.Name_Kana_Cor.value = record.Name_Kana_Cor_Nyuin.value
      });
    //}
    return event;
  });

  //外来の一時保管フィールドがchangeしたらメインフィールドにコピーする（入院の一時保管が動いたときにも発動してはいけないので、イベントハンドラは分離）
  kintone.events.on(events_temp_Gairai, function(event) {
    let record = event.record;
//    if(record.Name_Kanji_Cor_Gairai){
      Fields_PtInfo.forEach((item,i)=>{
        record[Fields_PtInfo[i]].value = record[Fields_PtInfo[i]+'_Gairai'].value; //例：record.Name_Kana_Cor.value = record.Name_Kana_Cor_Gairai.value
      });
 //   }
    return event;
  });



//年月触ったときに期間に代入
  kintone.events.on(['mobile.app.record.create.change.検査年','mobile.app.record.create.change.検査月'], function(event){
    var record = event.record;
    var kensaYear = record.検査年.value;
    var kensaMonth = record.検査月.value;
//    var test = luxon.DateTime.local(2021,8,26,12,34,56);
    if(kensaYear && kensaMonth){
    record.期間1.value = luxon.DateTime.local(Number(kensaYear),Number(kensaMonth),1,1,0,0).toFormat('yyyy-MM-dd');//月初(1日)
    record.期間2.value = luxon.DateTime.local(Number(kensaYear),Number(kensaMonth),1,1,0,0).endOf('month').toFormat('yyyy-MM-dd');//月末

//    console.log(kensaYear,kensaMonth);
//    console.log(luxon.DateTime.local(Number(kensaYear),Number(kensaMonth),1,1,0,0).toFormat('yyyy-MM-dd'));
//    console.log(luxon.DateTime.local(2021,8,26,12,34,56).toFormat('yyyy-MM-dd'));
    }
    return event;
  });



  let koumokuEvents = [
    "mobile.app.record.create.change.外来診察の項目","mobile.app.record.create.change.内視鏡の項目","mobile.app.record.create.change.CTの項目","mobile.app.record.create.change.超音波の項目",
    "mobile.app.record.edit.change.外来診察の項目","mobile.app.record.edit.change.内視鏡の項目","mobile.app.record.edit.change.CTの項目","mobile.app.record.edit.change.超音波の項目"
    ];
  kintone.events.on(koumokuEvents, function(event){
    let record = event.record;
    //特記事項の自動選択
  //当日朝食抜きの項目
    if(record.CTの項目.value === "腹部CT" || record.CTの項目.value === "頸〜腹部CT" || record.CTの項目.value === "腹部造影CT"){
      record.特記事項_CT.value.push("当日朝絶食で来院ください。水・お茶は飲んでOK。");
    }
    if(record.超音波の項目.value === "腹部超音波"){
      record.特記事項_各種超音波外来.value.push("当日朝絶食で来院ください。水・お茶は飲んでOK。");
      record.特記事項_各種超音波外来.value.push("検査１時間前からおしっこを溜めた状態でお越しください。");
    }
    //5分前に来てほしくて、結果説明は翌週以降の項目
    if(record.超音波の項目.value === "腹部超音波" || record.超音波の項目.value === "心臓超音波"  || record.超音波の項目.value === "甲状腺超音波" || record.超音波の項目.value === "頸動脈超音波" || record.超音波の項目.value === "体表超音波"){
      record.特記事項_各種超音波外来.value.push('当日は検査時間の5分前までにお越しください。結果説明は翌週以降にお越しください。');
    }

    //変更した後は戻れない様にする。（遡って操作したときに予約枠との整合性を崩すことを避けるため）
    NoDupKoumoku.forEach((item,i)=>{record[item].disabled = true;});
    
    return event;
  });

//検査項目を選択したときの設定。ICの場合は、家族情報をDropdownとして作成して表示
  kintone.events.on(['mobile.app.record.create.change.検査項目1','mobile.app.record.edit.change.検査項目1'], function(event){
    let record = event.record;



    if(record.検査項目1.value==="IC"){
        //====meiboアプリから家族（キーパーソン）情報等をGETする。====
      var params = {
        'app':MyNamespace.meibo_appID,
  //          "id": 12830
        'query': 'Pt_ID = ' + record.ID_Cor.value
      };

        kintone.api(kintone.api.url('/k/v1/records.json', true), 'GET', params, function(resp){
//          var record = kintone.mobile.app.record.get();
          var resp1 = resp.records[0];  //配列で帰ってきてるので、0番目のレコード部分だけ抽出
          var itemList = [];

          if(resp1.Name1.value && resp1.Tel1_1.value){
            itemList.push({value: resp1.Name1.value + "Tel:" + resp1.Tel1_1.value});
          }else if (resp1.Name1.value && resp1.Tel1_2.value){
            itemList.push({value: resp1.Name1.value + "Tel:" + resp1.Tel1_2.value});
          }
          if(resp1.Name2.value){itemList.push({value: resp1.Name2.value + "Tel:" + resp1.Tel2.value})}
          if(resp1.Name3.value){itemList.push({value: resp1.Name3.value + "Tel:" + resp1.Tel3.value})}
          itemList.push({value: 'その他'});
          itemList.push({value: '回診時'});

          const spDropdown = kintone.mobile.app.record.getSpaceElement("Dropdown_Space1");
          const drKeyname = new Kuc.Dropdown({
            label: "連絡先・連絡方法",
            requireIcon: "false",
            items: itemList,
            visible: true,
            disabled: false
          });

//          console.log(drKeyname);
//          console.log(itemList);
          spDropdown.appendChild(drKeyname);

          drKeyname.addEventListener('change', event => {
            let record = kintone.mobile.app.record.get();

            //回診時かどうかで表示変更
            if(drKeyname.value === "回診時" || drKeyname.value === "その他"){//リンクしないものは一旦白紙にする。
              record.record.連絡先_氏名.value = "";
              record.record.連絡先_Tel.value = "";
            }
            if(drKeyname.value === "回診時"){//回診時は開始時刻を消す。
              record.record.回診時.value = "回診時";
            }else{
              record.record.回診時.value = "";
            }
            kintone.mobile.app.record.setFieldShown("回診時", Boolean(drKeyname.value === "回診時"));//回診時なら表示;
            kintone.mobile.app.record.setFieldShown("連絡先_氏名", Boolean(drKeyname.value !== "回診時"));//回診時以外なら表示;
            kintone.mobile.app.record.setFieldShown("連絡先_Tel",Boolean(drKeyname.value !== "回診時"));

            //選択した内容によって値を代入
            switch(drKeyname.value){
              case resp1.Name1.value + "Tel:" + resp1.Tel1_1.value:
                record.record.連絡先_氏名.value = resp1.Name1.value;
                record.record.連絡先_Tel.value = resp1.Tel1_1.value;
              break;
              case resp1.Name1.value + "Tel:" + resp1.Tel1_2.value:
                record.record.連絡先_氏名.value = resp1.Name1.value;
                record.record.連絡先_Tel.value = resp1.Tel1_2.value;
              break;
              case resp1.Name2.value + "Tel:" + resp1.Tel2.value:
                record.record.連絡先_氏名.value = resp1.Name2.value;
                record.record.連絡先_Tel.value = resp1.Tel2.value;
              break;
              case resp1.Name3.value + "Tel:" + resp1.Tel3.value:
                record.record.連絡先_氏名.value = resp1.Name3.value;
                record.record.連絡先_Tel.value = resp1.Tel3.value;
              break;
            }


            kintone.mobile.app.record.set(record);
            console.log(event);
//            console.log(resp1);
          });

//          console.log("respの中身:",resp);
//          console.log("キーパーソン: ", resp.records[0].Name1.value, resp.records[0].Name2.value,resp.records[0].Name3.value);


    //上で設定した代入を実行
//        kintone.mobile.app.record.set(record);
          console.log("GET 成功");

        }, function(error){
          alert('連絡先情報を取得できませんでした。\n連絡先を取得するには、入退院患者情報アプリでID等を取得する必要があります。\nこのまま続けてレコード作成することもできますが、その際は連絡先は手入力となります。');
          console.log(error);
        });
    }

    return event;
  });

//各種超音波の時は心臓超音波を選んではいけないようにする。
  kintone.events.on(['mobile.app.record.create.change.超音波の項目','mobile.app.record.edit.change.超音波の項目'], function(event){
    var record = event.record;
    if(record.超音波の項目.value === "心臓超音波" && record.検査項目1.value === "各種超音波外来"){
      record.超音波の項目.error = "心臓超音波は「各種超音波外来」ではなく「心臓超音波外来」の枠から予約してください。";
    }else{
      record.超音波の項目.error = null;
    }
    
    return event;
  });


//実施日が選択されたとき、項目と実施日の組み合わせで予約枠をGET
  kintone.events.on(['mobile.app.record.create.change.実施日','mobile.app.record.edit.change.実施日','mobile.app.record.create.change.検査項目1','mobile.app.record.edit.change.検査項目1'], function(event){
    var record = event.record;
    
    //これは、change.検査項目1だけをイベントハンドラにしても良いかも美容系（まずはレーザー脱毛）の場合、契約プランから当該患者のプランをlookup
    if(record.検査項目1.value === "レーザー脱毛"){
      //患者IDを検索窓に転記
      record.Contract_lookup.lookup = true;
      record.Contract_lookup.value = record.ID_Cor.value;
    }
    return event;
  });

//予約枠アプリと連動しないもので時刻が必要なもの(IC)は、開始時刻が入力されたら終了時刻には30分後を代入する
  kintone.events.on(['mobile.app.record.create.change.開始時刻','mobile.app.record.edit.change.開始時刻'], function(event){
    var record = event.record;

    startTime = luxon.DateTime.fromISO(record.実施日.value + "T" + record.開始時刻.value);
    endTime = startTime.plus({minutes: 30}).toFormat('HH:mm');
//    console.log(startTime,endTime);

    //モバイル版では時間と分を別で入力するので、不完全なときにreturn eventをイベントしたら開始時刻に空白が返ってしまって先にすすめなくなる。
    //そのため、以下のif内でreturn eventする。
    if(record.開始時刻.value){
      //入力されていればエラー解除
      record.開始時刻.error = null;
      //開始時刻に値があったら終了時刻も表示
      kintone.mobile.app.record.setFieldShown('終了時刻', Boolean(record.開始時刻.value));

      //ICは終了時刻には30分後を代入
      if(record.検査項目1.value==="IC"){
      record.終了時刻.value = endTime;
      }

      return event;//時刻がundefinedのときにeventをreturnすると、空白を返すのでバグって使えなくなる。
    }
  });


 //単品のときは保存時にエラーチェック
  kintone.events.on(['mobile.app.record.create.submit','mobile.app.record.edit.submit'], function(event) {
    let record = event.record;

    //予約枠制御で作るものは概要に値を代入
    if(boolYoyaku1(event)){




    //概要の中身gaiyouvalを生成
    makeGaiyouval(event);


    //印刷する特記事項の内容を定義していく
      let tokkiVal_print = "";

      //検査名があれば入力していく
      kenshinCourse.forEach((item,i)=>{
        if(record[item].value){
          tokkiVal_print += record[item].value + ". ";
        }
      });
      if(record.門真市の項目.value.length>0){
        tokkiVal_print += record.門真市の項目.value + ". "
      }

      //MRSOにチェックがあれば追記
      if(record.MRSO.value.length > 0){
        tokkiVal_print += "MRSO. ";
      }
      //検査結果の通知方法
      if(record.検査結果の通知方法.value){
        tokkiVal_print += record.検査結果の通知方法.value + ". ";
      }
      //複数選択のフィールドで選んだものを添付。（ただし、超音波だけは各種超音波の"特記事項_各種超音波外来"フィールドを共通で使うので場合分けする(2023/01/18~)）
      tokkiKoumoku.forEach((item)=>{
        if(record["特記事項_"+item].value.length >0){
          tokkiVal_print += record["特記事項_"+item].value;
        }
      });
      if(record.特記事項_各種超音波外来.value.length >0){
        tokkiVal_print += record.特記事項_各種超音波外来.value;
      }   


      //備考の内容は、続けて特記事項に入力
      if(record.備考.value){
        tokkiVal_print += record.備考.value;
      }

      record.概要.value = gaiyouVal;
      record.概要_2.value = gaiyouVal;
      record.予約表タイトル1.value = gaiyouTitle;
      record.予約表タイトル2.value = gaiyouTitle;
      record.特記事項_印刷用1.value = tokkiVal_print;
      record.特記事項_印刷用2.value = tokkiVal_print;
    }




//=====保存時に必須事項が入ってなかったらエラーを返す。~~~~~~
    //単品作成モード
    if(record.作成モード.value === 'レコードを1つ作成'){
      //外来or入院、氏名、検査項目、実施日は必須
      if(!record.外来or入院.value){record.外来or入院.error = '選択してください';}
      if(!record.Name_Kanji_Cor.value){
        alert('患者情報を取得してください');
        record.Name_Kanji_Cor.error = '患者情報を取得してください';}
      if(!record.検査項目1.value){record.検査項目1.error = '検査項目を入力してください';}
      if(!record.実施日.value){record.実施日.error = '日付を選択してください';}
      //外来診察のときは今の所は項目の必須化はしない
      //上下部内視鏡検査のときは、内視鏡の項目を選択していないとエラー
      if(record.検査項目1.value === "上下部内視鏡検査" && !record.内視鏡の項目.value){record.内視鏡の項目.error = '項目を選択してください';}
      //CTのときは、CTの項目を選択していないとエラー
      if(record.検査項目1.value === "CT" && !record.CTの項目.value){record.CTの項目.error = '項目を選択してください';}
      //各種超音波外来のときは、超音波の項目を選択していないとエラー
      if(record.検査項目1.value === "各種超音波外来" && !record.超音波の項目.value){record.超音波の項目.error = '項目を選択してください';}
    }else if(record.作成モード.value === '一括作成 (ノルマ確認)'){
      //検査項目は必須
      if(!record.検査項目_一括.value){
        record.検査項目_一括.error = '検査項目を選択してください';
        event.error = '検査項目を選択してください。\n「追加予定日」や「結果」が入力されているレコードは一括で生成できます。';
      }
    }else{//作成モード未選択でも良いが、そのときも氏名は必要とする
//      record.作成モード.error = '作成モードを選択してください';
      if(!record.Name_Kanji_Cor.value){
        record.Name_Kanji_Cor.error = '患者情報を取得してください';

      }
    }

    //開始時刻、IDを選んでいるときは、開始時刻がなければエラー（ただし、回診時に値が入っていた時は除く）
    if(record.検査項目1.value==="IC"  && !record.開始時刻.value  && !record.回診時.value){
      record.開始時刻.error = "開始時刻を入力してください";
      alert("開始時刻を入力してください。");
    }
    //予約枠があるものは開始時刻がなければ予約枠を選択できていないのでエラー。
    if(boolYoyaku1(event) && !record.開始時刻.value){
       record.開始時刻.error = "予約枠を選択してください";
      alert("予約枠を選択してください。");
    }

    //事由
    if(record.検査項目1.value==="IC" && !record.事由.value){
      record.事由.error = "選択してください";
    }

    //美容関係は契約ID取得が必須
    if(record.検査項目1.value==="レーザー脱毛" && !record.Contract_ID.value){
      record.Contract_ID.error = "契約プランを取得してください";
    }
    return event;
  });

  //submit.successで各種Rest API連携
  kintone.events.on('mobile.app.record.create.submit.success', async (event) => {
    let record = event.record;

    //ポストする時間を計算
     startTime = luxon.DateTime.fromISO(record.実施日.value + "T" + record.開始時刻.value);
     endTime = startTime.plus({minutes: 30}).toFormat('HH:mm');


    try{
    //一括モードのときはレコードを一括でPOST！
    if (record.作成モード.value.indexOf('一括') > -1) {
      await postIkkatsu(event);
    }

    //予約と連携しているものは予約数を増やす
    if(boolYoyaku1(event)){
      await putyoyakuwaku(event,"add");
    }

    //契約プランのものは、過去の予約回数を追加する。
    if(record.検査項目1.value === "レーザー脱毛"){
      await putContractNum(event,"add");
    }

    //大腸カメラも続けて予約するときは、条件をそろえて新規作成

     if(record.胃_大腸カメラ.value === "大腸カメラも続けて予約"){
      await postNextrecord(event);
    }
    } catch (e) {
      // パラメータが間違っているなどAPI実行時にエラーが発生した場合
      alert(e.message);
      return event;
    }

    
  });

  kintone.events.on(['mobile.app.record.detail.delete.submit','mobile.app.record.index.delete.submit'],function(event) {
    var record = event.record;
  //予約枠のあるものは予約数を1つ減らす
    if(boolYoyaku1(event)){
      putyoyakuwaku(event,"substract");
    }

    //契約プランのあるものは予約数を1つ減らす
    if(record.検査項目1.value === "レーザー脱毛"){
      putContractNum(event,"substract");
    }
  });



  kintone.events.on('mobile.app.record.print.show', function(event) {
    var record = event.record;
    //全てのレコードを一旦消去
    for ( var item in record ) {
      kintone.mobile.app.record.setFieldShown(item, false);
        console.log(item);
     }
    //↓関連レコードはevent.recordにないみたい・・・
    kintone.mobile.app.record.setFieldShown("この患者の今後の検査一覧", false);
    


    //必要なものフィールドのみ選択して表示
    let selectFields =["予約表タイトル1","予約表タイトル2","概要","概要_2","特記事項_印刷用1","特記事項_印刷用2","病院名1","病院名2"];

    let elements = [];
    
    selectFields.forEach((item,i)=>{
      kintone.mobile.app.record.setFieldShown(item, true);
      elements[i] = kintone.mobile.app.record.getFieldElement(item);
    });

/*
//QRコードを表示したいときは以下のコマンドを動かす！
    if(record.検査項目1.value === "上下部内視鏡検査"){
      kintone.mobile.app.record.setFieldShown("上下部内視鏡検査", true);
      kintone.mobile.app.record.setFieldShown('QR_image',true);
//      makeQR(event,"camera");
    }else if(record.検査項目1.value === "各種超音波外来"){
      kintone.mobile.app.record.setFieldShown("各種超音波外来", true);
      kintone.mobile.app.record.setFieldShown('QR_image',true);
//      makeQR(event,"echo");
    }
*/
    //スペースの削除
    hideSpace("printShow");


//タイトル部分
    elements[0].style.fontSize = '32px';
    elements[0].style.textAlign = 'center';
    elements[0].style.borderWidth  = '0px';
    elements[1].style.fontSize = '32px';
    elements[1].style.textAlign = 'center';
    elements[1].style.borderWidth  = '0px';

//本文
    elements[2].style.fontSize = '26px';
//    element1.style.fontWeight ='bold'; 
//    element1.style.textDecorationLine = 'underline';
    elements[3].style.fontSize = '26px';
//特記事項
    elements[4].style.fontSize = '24px';
    elements[5].style.fontSize = '24px';

//病院名
    elements[6].style.fontSize = '24px';
    elements[6].style.textAlign = 'right';
    elements[6].style.borderWidth  = '0px';

    elements[7].style.fontSize = '24px';
    elements[7].style.textAlign = 'right';
    elements[7].style.borderWidth  = '0px';

    //詳細画面に遷移するボタンを作る===========
    var appID = kintone.mobile.app.getId();
    var returnURL = slicedURL + appID + "/show#record=" + kintone.mobile.app.record.getId();
    var myReturnButton = document.createElement('button');
    myReturnButton.id = 'my-Return-button';
    myReturnButton.innerText = '️詳細画面に戻る';
    myReturnButton.innerHTML = "<a href=" + returnURL +">" + "詳細画面に戻る ↩" + "</a>";
    kintone.mobile.app.record.getSpaceElement('return_space').appendChild(myReturnButton);//PC版

    //内視鏡とエコーはQRコードを生成して画像として保存
    if(record.検査項目1.value === "上下部内視鏡検査"){
      makeQR(event, "camera");
      //QR画像を添付ファイルとして保存
      saveCanvas();
    }else if(record.検査項目1.value === "各種超音波外来" || record.検査項目1.value === "心臓超音波外来"){
      makeQR(event, "echo");
      saveCanvas();
    }
    

  });



})(jQuery);
