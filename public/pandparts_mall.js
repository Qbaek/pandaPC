var gPandaApiBase = "";

function samp() {
  window.alert("samp 함수 실행2");
}

// window.samp = function() {
//   };

$(function ($) {
  // //.('.single-item-header',true,1,6000,'.head_banner .btn_next','.head_banner .btn_prev');//search bar 옆 배너
  // slideSlicksHorizontal('.slider_myrecent',false,3,null,'.cont_re .btn_next','.cont_re .btn_prev'); // 최근본상품
  // //slideSlicksVertical('.head_notice',3000,null,null);//header 공지사항
  // //slideSlicksHorizontal('.slide-request .rqBannerSlide',false,1,null,'.mrequest .next_btn','.mrequest .prev_btn');//search bar 옆 배너
  // //slideSlicksVertical('.foot_notice',3000,'.sec_notice .btn_down','.sec_notice .btn_up');//하단 공지사항
  // quickFixed();//quick;
  // footQuickScroll();// 하단 quick;
  // mainSearch(); // 메인 search;
  // recentPrdDel();//최근 검색어 삭제;.
  allCategory(); //전체카테고리
  //companyHeaderLotteryGraph();//기업몰 해더 복권 그래프
});

function allCategory() {
  $(document).on(
    "mouseenter focusin",
    ".category_wrap .category_btn",
    function () {
      var $cateWrap = $(".category_wrap");
      var $cateMask = $(".category_mask");
      var $cateList = $(".category_list");

      $(this).closest(".category_wrap").addClass("active");
      $cateMask.addClass("active");
    }
  );

  $(document).on("mouseenter focusin", ".category_list > li > a", function () {
    var $cateWrap = $(".category_wrap");
    var $cateMask = $(".category_mask");
    var $cateList = $(".category_list");

    //$(this).closest('li').addClass('active').siblings().removeClass('active');
    //1차카테고리 색깔 검은색을 변경적용 - 2020.05.11 by Aniss
    $(this)
      .closest("li")
      .addClass("category_b active")
      .siblings()
      .removeClass("active");
  });

  $(document).on(
    "mouseenter focusin",
    ".category_list .dp2_con > ul > li > a",
    function () {
      var $cateWrap = $(".category_wrap");
      var $cateMask = $(".category_mask");
      var $cateList = $(".category_list");

      $(this).closest("li").addClass("active").siblings().removeClass("active");
      $(this).closest("ul").siblings().find("> li").removeClass("active");
    }
  );

  $(document).on("mouseleave", ".category_wrap", function () {
    var $cateWrap = $(".category_wrap");
    var $cateMask = $(".category_mask");
    var $cateList = $(".category_list");

    $cateWrap.removeClass("active");
    //		$cateList.find('> li').removeClass('active');
    //		$cateList.find('.dp2').removeClass('active');
    $cateMask.removeClass("active");
  });

  // $cateList.find('.dp2').on('mouseleave focusout',function(){
  //     var $cateWrap = $('.category_wrap');
  //     var $cateMask = $('.category_mask');
  //     var $cateList = $('.category_list');

  // 	$cateList.find('.dp2_con > ul > li').removeClass('active');
  // });
}

function getNextCatgNodes2(auth_order) {
  //	window.alert('samp 함수 실행2');
}

function getNextCatgNodes(auth_order, base_url) {
  var dpid_use = $("#dpid_use_" + auth_order).val();

  if (dpid_use == null || dpid_use == 0) {
    if (base_url !== undefined && base_url !== null && base_url.length > 0)
      gPandaApiBase = base_url;

    if (gPandaApiBase.length == 0) return;

    $.ajax({
      // type: 'POST',
      // url: 'http://localhost:5001/api/category/getNextCatg',
      // dataType: 'json',
      type: "GET",
      url: gPandaApiBase + "/api/category/getNextCatg",

      data: {
        auth_order: auth_order,
      },
      success: function (data) {
        $("#dpid_use_" + auth_order).val(1);
        var rehtml = "";
        var maxlength = 0;

        if (data.the_depth == 1) {
          maxlength = 24;
          if (data.catglist.length < maxlength) {
            maxlength = data.catglist.length;
          }

          for (var i = 0; i < maxlength; i++) {
            var dd = data.catglist[i];
            var isMall = "";

            if (dd.catg_is_mall == "Y") {
              isMall = "mall";
            }

            rehtml += "<li>";

            rehtml += `<a href="/parts/${isMall}category/${dd.catg_code}" onmouseover="getNextCatgNodes(${dd.catg_code});" 
                        data-ga-event="click_category_menu" data-menu-category1="${dd.catg_name}">${dd.catg_name}</a>`;

            rehtml += '<div class="dp2">';
            rehtml +=
              '<input type="hidden" id="dpid_use_' +
              dd.catg_code +
              '" value="0">';
            rehtml += "<h2>" + dd.catg_name + "</h2>";
            rehtml +=
              '<div class="dp2_con" id="dpid_' + dd.catg_code + '"></div>';
            rehtml += "</div>";
            rehtml += "</li>";
          }

          $(".category_list").html(rehtml);
        } else if (data.the_depth == 2) {
          maxlength = 68;
          if (data.catglist.length < maxlength) {
            maxlength = data.catglist.length;
          }
          for (var i = 0; i < maxlength; i++) {
            var dd = data.catglist[i];
            var isMall = "";

            if (dd.catg_is_mall == "Y") {
              isMall = "mall";
            }

            if (i % 17 == 0) {
              rehtml += "<ul>";
            }
            rehtml += "<li>";

            rehtml += `<a href="/parts/${isMall}category/${dd.catg_code}" onmouseover="getNextCatgNodes(${dd.catg_code});" 
                        data-ga-event="click_category_menu" data-menu-category1="${dd.catg_name1}" data-menu-category2="${dd.catg_name}">${dd.catg_name}</a>`;

            rehtml +=
              '<input type="hidden" id="dpid_use_' +
              dd.catg_code +
              '" value="0">';
            rehtml += '<div id="dpid_' + dd.catg_code + '"></div>';
            rehtml += "</li>";
            if (i % 17 == 16) {
              rehtml += "</ul>";
            }
          }
          $("#dpid_" + auth_order).html(rehtml);
        } else if (data.the_depth == 3) {
          maxlength = 30;
          if (data.catglist.length < maxlength) {
            maxlength = data.catglist.length;
          }

          if (data.catglist.length > 0) {
            rehtml += '<div class="dp3">';

            for (var i = 0; i < maxlength; i++) {
              var dd = data.catglist[i];

              var isMall = "";

              if (dd.catg_is_mall == "Y") {
                isMall = "mall";
              }

              rehtml += `<a href="/parts/${isMall}category/${dd.catg_code}" data-ga-event="click_category_menu"  
                          data-menu-category1="${dd.catg_name1}"  data-menu-category2="${dd.catg_name2}"
                          data-menu-category3="${dd.catg_name}">${dd.catg_name}</a>`;
            }
            rehtml += "</div>";
          }
          $("#dpid_" + auth_order).html(rehtml);
        }
      },
      error: function (jqxHR, textStatus, errorThrown) {
        console.log("Err");
      },
    });
  }
}
