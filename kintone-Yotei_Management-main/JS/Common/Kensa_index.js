//モバイル版のときはapp.→mobile.app.にするだけで良いはず。

(function() {
  'use strict';
  
  const holidaycolor = (event)=>{
          // 土曜日を強調表示する
      document.querySelectorAll(".calendar-cell-gaia.sat-calendar-gaia,.calendar-weekday-sat-gaia").forEach(el=>{
          el.style.backgroundColor = "#eff9ff";
          el.style.color = "#bedeef";
      });
      // 日曜日を強調表示する
      document.querySelectorAll(".calendar-cell-gaia.sun-calendar-gaia,.calendar-weekday-sun-gaia").forEach(el=>{
          el.style.backgroundColor = "#fff0ea";
          el.style.color = "#ef8a63";
      });
   
      // 祝日に名称追加と強調表示する
      document.querySelectorAll(".calendar-cell-gaia").forEach(el=>{
          var d = el.id.match(/\d{4}-\d{2}-\d{2}/)[0];
          var holidays = holiday_jp.between(new Date(d) ,new Date(d));
          if(holidays.length > 0){
              // 祝日の名称を追加する
              el.querySelector("span").innerText += ' ' + holidays[0].name;
              // 祝日を強調表示にする 
              el.style.backgroundColor = "#fff0ea";
              el.style.color = "#ef8a63";
          } 
      });
  };
  
  const set_listcolor = (event)=>{
    var eles;
    // カレンダービューの表示時にフィールド値の条件に応じて、文字色、フィールドの背景色を変更する
    if(isMobile(event.type)) {
      eles = document.getElementsByClassName("gaia-mobile-v2-app-index-calendar-table-cell-body-list-item");  //モバイル版
    } else {
      eles = document.getElementsByClassName("cellitem-value-gaia");  //PC版
    }
  
  //		  
      //タイトルの条件毎に色分け
  		for (var i = 0, il = eles.length; i < il; i++) {
  			var ele = eles[i];
  			ele.style.fontWeight = 'bold';
  //			ele.style.backgroundColor = 'plum'; //モバイル版のみ
  
  //検査の種類で色分け
        if(ele.textContent.indexOf("PCR") >= 0){
  				 ele.style.color = 'blue';
        }
  
  //ステータスで色分け
  			if (ele.textContent.indexOf("実施できなかった") >= 0 || ele.textContent.indexOf("拒否") >= 0) {
  				 ele.style.color = 'lightgray';
  			}else if(ele.textContent.indexOf("予定") >= 0){
  				 ele.style.color = 'red';
  			}else if(ele.textContent.indexOf("再アポ") >= 0){
  				 ele.style.color = 'orange';
  			}else if(ele.textContent.indexOf("コスト") >= 0){
  				 ele.style.color = 'black';
  			}else if(ele.textContent.indexOf("1回") >= 0){
  				 ele.style.color = 'lime';
  			}else if(ele.textContent.indexOf("2回") >= 0){
  				 ele.style.color = 'green';
  			}else if(ele.textContent.indexOf("3回") >= 0){
  				 ele.style.color = 'darkgreen';
  			}
  		}
  };

  //一覧をシンプルなデザインで印刷すルボタン
  const printIndexButton = (event) => {
    //モバイル版の場合は実行しない。
    if(isMobile(event.type)) {return;}
    
    if (document.getElementById('print_index_button') === null) {

        let print_index_button = document.createElement('button');
        print_index_button.id = 'print_index_button';
        print_index_button.innerText = '一覧の簡易印刷';

        let query = kintone.app.getQuery();
        // PC版のみ処理 
//        let currentView;//なぜかifの外で定義していないと認識してくれない。
    //PC版のみ処理 
//    if(!isMobile(event.type)) {
    //	}else{
//          console.log("isMobile?:",isMobile(event.type));
          let currentView = document.getElementsByClassName('gaia-argoui-select')[0].title;//選択している一覧の名称を代入する。
//    	}
        console.log("event.type=",event.type);
        console.log("currentView=",currentView);
//        console.log(query);

        let views = {};
        let fields = [];
        let body  = {'app' : kintone.app.getId()};
        kintone.api(kintone.api.url('/k/v1/app/views', true), 'GET', body, function(resp) {
            // success
//            console.log(resp);
            views = resp;
//            console.log("fields: ",views.views[currentView].fields);
            fields = views.views[currentView].fields;
        }, function(error) {
            // error
            console.log(error);
        });

        let objFields = {};
        kintone.api(kintone.api.url('/k/v1/app/form/fields', true), 'GET', body, function(resp) {
            // success
            console.log("ofjFields: ", resp);
            objFields = resp;
        }, function(error) {
            // error
            console.log(error);
        });

        // ボタンクリック時の処理
        print_index_button.onclick = function() {
            let printJson = [];
            let body = {
                "app": kintone.app.getId(),
                "query": query,
                "fields": fields
            };
            kintone.api(kintone.api.url('/k/v1/records', true), 'GET', body, function(resp) {
                // success
//                console.log(resp);
//                console.log(objFields.properties[fields[1]].label);
                let printLabel = [];//配列
                let printJsonPre = {};//連想配列

                for (let i = 0, rowCount = resp.records.length; i < rowCount; i++ ) {
//                  console.log(fields.length,resp.records[i]);

                   printJsonPre = {};//一旦リセット
                   
                  for(let j = 0; j < fields.length ; j++ ){
//                    console.log(i, j);
                   printJsonPre[objFields.properties[fields[j]].label] = {};//まずは空白の（連想）配列を用意する。
                   printJsonPre[objFields.properties[fields[j]].label] = resp.records[i][fields[j]].value;//連想配列に値を代入する。
                  }

                  printJson.push(printJsonPre);
                  
                    
                }
                
                fields.forEach((item)=>{
                     printLabel.push(
                       objFields.properties[item].label
                     );
                  });
                
//                console.log("printJson",printJson);
//                console.log("printLabel",printLabel);
                printJS({printable: printJson,
                    properties:printLabel,
                    type: 'json'});
            }, function(error) {
                // error
                console.log(error);
            });
        };
        

      // PC版のみ処理 
      if(!isMobile(event.type)) {
      	kintone.app.getHeaderMenuSpaceElement().appendChild(print_index_button);//PC版のみ（モバイル版は印刷しない）
      }  
        
        }
 };
 
 const todayButton = (event) => {
     	//今日に絞り込むボタンを作る。
     	//バグ防止
   	  if (document.getElementById('today_button') !== null) {
            return;
        }

  	let urlsearch = decodeURI(location.search);//デコードしたURLクエリ
    let uri_prevview = urlsearch.match(/view=\d+/g);//現在のページのview番号を控える。
    let uri_prevquery = urlsearch.match(/query=.+/g);


        var today_button = document.createElement('button');
        today_button.id = 'today_button';
        today_button.innerText = '→今日に限定';

        // ボタンクリック時の処理
        today_button.onclick = function() {
          var next_uri = "https://"+ location.host + location.pathname;//まずは今のURLのパスまで代入。
          var next_query;
          //view番号がある場合はqueryの前は"&"でqueryを置き換える

          
            if(urlsearch.indexOf("実施日") === -1){
            
            //元々クエリがある場合とない場合とにわけて次のクエリを生成
            if(uri_prevquery){
              next_query = uri_prevquery + " and 実施日 = TODAY()";
            }else{
              next_query = "query=実施日 = TODAY()";
            }

              if(uri_prevview){
              next_uri += "?" +uri_prevview + "&" + next_query;
              }else{
                  next_uri += "?" + "&query=実施日 = TODAY()";
  //              next_uri = urlsearch + "&query=実施日 = TODAY()";
              }              
                console.log("次のURL:", next_uri, encodeURI(next_uri));
                location.href = encodeURI(next_uri);//%E5%AE%9F%E6%96%BD%E6%97%A5%20=%20TODAY()";
            }

        };
   
      var listElement;
      if(isMobile(event.type)) {
        // モバイル版の処理 
      		listElement = kintone.app.getHeaderSpaceElement();
      } else {
        // PC版の処理 
      		listElement = kintone.app.getHeaderMenuSpaceElement();
      }
      
     			//一覧表示のときだけtodayボタン
        if(event.viewType == "list"){
  			  listElement.appendChild( today_button );
        }
 };
  
  //一覧画面のフィールドでの選択肢を作るドロップボックス
  const createSelectBox = (event)=>{
         	//バグ防止
   	  if (document.getElementById('Koumoku_select') !== null) {
            return;
        }
//    console.log("event: ", event);
//    console.log("cybozu: ", cybozu);
    //抽出に使うフィールドコードを入力
    let select;//これは先に用意しておかないとうまく動かない。
    let selectFieldcode1 = "検査項目1";
  	let urlsearch = decodeURI(location.search);//デコードしたURLクエリ
    let uri_prevview = urlsearch.match(/view=\d+/g);//現在のページのview番号を控える。
    let uri_prevquery = urlsearch.match(/query=.+/g);

    var got_queryText = kintone.app.getQueryCondition();
    //選択したフィールドに関するクエリを抽出するreg
  	var reg = new RegExp(selectFieldcode1 + ' in \\(.+?\\)', 'g');//RegExpの中でのエスケープにはバックスラッシュが二つ必要。

     
  //		kintone.api('/k/v1/apps', 'GET', {}, 
    var body = {
      'app': kintone.app.getId()
    };
    
    kintone.api(kintone.api.url('/k/v1/app/form/fields.json', true), 'GET', body, function(resp) {
  	// データ取得

    

  	//プルダウンの選択肢を作っていく
  		select = document.createElement("select");
  		select.id = "Koumoku_select";
  		var option = document.createElement("option");
  		option.value = "表示する項目を選択";//←これはなくても動くみたい。要るのか？？
  		var text = document.createTextNode('表示する項目を選択');
  		option.appendChild(text);
  
  		select.appendChild(option);
  
  		var got_options = resp.properties[selectFieldcode1].options;//項目全部を連想配列で取得
  		var got_options_Arr = Object.keys(got_options);//keyを配列として取得
//      console.log("got_options_Arr=",got_options_Arr);
  		got_options_Arr.sort();//ソート
//      console.log("got_options_Arr=",got_options_Arr);
      
  		var prev_option = "";//現在の絞り込み項目
  		var prev_queryText = "";
      got_queryText = kintone.app.getQueryCondition();
      
      console.log("got_options：", Object.keys(got_options));//keyを配列として取得
  		console.log("デコードしたURLクエリ：", urlsearch);
  		console.log("got_queryText：",got_queryText);
  		//正規表現で条件を抽出（複数項目にも対応する）
  		console.log(urlsearch.match(/view=\d+/g));
//  		var reg = new RegExp(/".+?"/g);
//  		prev_option = got_queryText.match(/検査項目1 in \(".+?"/g);
  		prev_option = got_queryText.match(reg);//配列が返ってくるが、基本的に1つしか返ってこないと思うので0番目の値をとる。
  		

  		
  		if(!prev_option){
  		  prev_option="";
  		}
  //				console.log(got_options);
  
//      for (var item in got_options){
      got_options_Arr.forEach((item,i)=>{
  			 option = document.createElement("option");
  			option.value = item;
  			 text = document.createTextNode(item);
  			option.appendChild(text);
  			select.appendChild(option);
  		});

  		console.log("prev_option：",prev_option);
		
  		//現在のクエリ情報を表示させる。
  		if(prev_option){
  		  var prev_option2 = prev_option[0].match(/\(.+\)/g);//その中の()内の値を取り出す。
    		console.log("prev_option2：",prev_option2);
    		prev_queryText = "表示項目：" + prev_option2[0] + " ";
  		}
      const text1 = document.createTextNode(prev_queryText);

  
//レコード内でボタンを作るとき		
/*  		var recordElement = kintone.app.record.getHeaderMenuSpaceElement();
  		if( recordElement ){
        recordElement.appendChild( text1 );
  			recordElement.appendChild( select );
  			recordElement.appendChild( today_button );
  		}*/
  		
      var listElement;
      if(isMobile(event.type)) {
        // モバイル版の処理 
      		listElement = kintone.app.getHeaderSpaceElement();
      } else {
        // PC版の処理 
      		listElement = kintone.app.getHeaderMenuSpaceElement();
      }
      
  		if( listElement ){
  			listElement.appendChild( select );
        listElement.appendChild( text1 );
  		}
  
  		select.onchange = check;
  	}, 
  			// エラー処理
  			function (resp) {
  				var errmsg = 'An error occurred while getting records.';
  				if (resp.message !== undefined) {
  					errmsg += '\n' + resp.message;
  					alert(errmsg);
  				}
  			}
  
  		);
  		//選択後の動作を決める。
  		function check(){
  		  console.log(select);
  			var selectValue = select.value;
        let uri_path = "https://"+ location.host + location.pathname; //seikohkai.cybozu.com/k/guest/10/129/?query=";

        //次に表示させるクエリ部分を生成する。ただし、別のフィールドに対して設定されている値は変化しないようにする。
        var next_query;
        if(got_queryText){
        //既に同じフィールドの指定がある場合はreplace。まだない場合は、今のクエリに追加する。
          if(got_queryText.match(reg)){
            next_query = 'query= ' + got_queryText.replace(reg, selectFieldcode1 + ' in ("' + selectValue + '")');
          }else{
            next_query = 'query= ' + got_queryText + ' and ' + selectFieldcode1 + ' in ("' + selectValue + '")';
          }
        }else{
          next_query = 'query= ' + selectFieldcode1 + ' in ("' + selectValue + '")';
        }
        console.log("next_query: ",next_query);
        let uri_query = 'query= ' + selectFieldcode1 + ' in ("';
          uri_query += selectValue;
          uri_query += '")';
        //エンコーディング
        let encodedURI_query = encodeURI(next_query);//uri_query);
        let fullpathVal = uri_path + "?"; //移動するフルパス+"?"

        //view番号がある場合はそれを添える（このときは後ろにqueryが続くので&も添える。）
        if(uri_prevview){
          fullpathVal += uri_prevview + "&";
        }
        if(encodedURI_query){
          fullpathVal += encodedURI_query;
        }

  			if(selectValue != "項目を選択"){
          location.href = fullpathVal;
  			}
  
  		}
  	};

  
  kintone.events.on('app.record.index.show', function(event) {
    //各項目にジャンプするボタン
//    itemButton(event);
      
    //各項目にジャンプするプルダウン
    createSelectBox(event);
  
    // カレンダー表示のときの設定
    if(event.viewType == "calendar") {
      
      //条件ごとに色分け
      set_listcolor(event);
  
      //===↓↓休日の色分けはモバイル版対応できていないのでPC版のみ処理 
      if(!isMobile(event.type)) {
        holidaycolor(event);
      }

    }else if(event.viewType == "list"){//カレンダー以外(つまり一覧のとき)
      printIndexButton(event);
      todayButton(event);
    }


  });
})();
