import React, { Component } from "react";
import HttpPost from "../../utils/request";
import "./SlideCaptcha.css";

// 滑动拼图验证：前端拖动 + 后端核验（/graph/slide 拉素材，/graph/slide/verify 判定）。
// 后端按 300x160 基准画布生成缺口（gapX 存 Redis，不下发前端），gapY 仅用于拼图纵向定位。
// 用户拖动拼图块与背景缺口视觉对齐后，把当前 x 按 300 基准换算成 userX 提交后端比对。
export default class SlideCaptcha extends Component {
  constructor(props) {
    super(props);
    this.state = {
      dragging: false,
      startX: 0,
      currentX: 0,
      verified: false,
      success: null,
      // 后端拼图素材（gapX 不下发，仅 gapY 用于纵向定位）
      captchaId: "",
      bg: "",
      piece: "",
      gapY: 0,
      loading: true,
      loadError: false,
      // 后端核验基准画布宽度
      canvasWidth: 300,
      canvasHeight: 160,
    };
    this.trackRef = null;
    this.sliderRef = null;
    // loadSlide 请求序号，防快速重试时旧响应覆盖新素材
    this._slideReqId = 0;
  }

  componentDidMount() {
    this._unmounted = false;
    this.loadSlide();
  }

  componentWillUnmount() {
    this._unmounted = true;
    document.removeEventListener("mousemove", this.onDocMove, false);
    document.removeEventListener("mouseup", this.onDocEnd);
    document.removeEventListener("touchmove", this.onDocMove, { passive: false });
    document.removeEventListener("touchend", this.onDocEnd);
  }

  // 拉取滑动拼图素材（后端 /graph/slide，Task 3 已加 POST 路由，用现有 HttpPost 调用）
  loadSlide = () => {
    var that = this;
    // 请求序号：快速连续点击「重试」时丢弃在途旧响应，避免旧素材覆盖新素材的 captchaId
    var reqId = ++this._slideReqId;
    HttpPost("graph/slide", {})
      .then(function (res) {
        // 卸载保护 + 序号防竞态：组件已卸载或被更新的请求取代时不 setState
        if (that._unmounted || reqId !== that._slideReqId) return;
        if (res.data && res.data.code === 200 && res.data.data) {
          var d = res.data.data;
          that.setState({
            captchaId: d.captchaId || "",
            bg: d.bg || "",
            piece: d.piece || "",
            gapY: typeof d.gapY === "number" ? d.gapY : 0,
            loading: false,
            loadError: false,
            currentX: 0,
            success: null,
            verified: false,
          });
        } else {
          that.setState({ loading: false, loadError: true });
        }
      })
      .catch(function () {
        if (that._unmounted || reqId !== that._slideReqId) return;
        that.setState({ loading: false, loadError: true });
      });
  };

  handleStart = (e) => {
    // 素材加载中/失败/验证失败待重试时禁止拖动，避免提交空 captchaId
    if (this.state.verified || this.state.loading || this.state.loadError || this.state.success === false) return;
    var clientX = e.touches ? e.touches[0].clientX : e.clientX;
    this.setState({ dragging: true, startX: clientX, currentX: 0 });
    // 拖动期间挂 document 级监听，指针移出滑块仍可继续 / 正确结束；passive:false 允许 preventDefault
    document.addEventListener("mousemove", this.onDocMove, false);
    document.addEventListener("mouseup", this.onDocEnd);
    document.addEventListener("touchmove", this.onDocMove, { passive: false });
    document.addEventListener("touchend", this.onDocEnd);
  };

  onDocMove = (e) => {
    if (!this.state.dragging) return;
    e.preventDefault();
    var clientX = e.touches
      ? (e.touches[0]
          ? e.touches[0].clientX
          : e.changedTouches
            ? e.changedTouches[0].clientX
            : this.state.startX)
      : e.clientX;
    var trackWidth = this.trackRef ? this.trackRef.offsetWidth : 300;
    var sliderWidth = this.sliderRef ? this.sliderRef.offsetWidth : 40;
    var maxMove = trackWidth - sliderWidth;
    var moveX = Math.max(0, Math.min(clientX - this.state.startX, maxMove));
    this.setState({ currentX: moveX });
  };

  onDocEnd = (e) => {
    if (!this.state.dragging) return;
    this.detachDocListeners();
    var that = this;
    // 素材未加载到 captchaId：不提交核验，重新拉取
    if (!this.state.captchaId) {
      that.setState({ dragging: false });
      that.loadSlide();
      return;
    }
    // 未真正拖动（currentX=0，如只按下未移动即松开）：不提交核验、不消费 captchaId，
    // 与 sign.tpl 的 slideDrag.moved 防护一致，避免浪费一次素材
    if (this.state.currentX <= 0) {
      that.setState({ dragging: false });
      return;
    }
    var trackWidth = this.trackRef ? this.trackRef.offsetWidth : 300;
    // 把前端拖动 x 按轨道宽度线性换算为 300 基准画布的 userX（与拼图定位同一基准）
    var userX = Math.round((this.state.currentX / Math.max(trackWidth, 1)) * this.state.canvasWidth);
    // 提交字符串：后端 GraphController.SlideVerify 用 params["userX"].(string) 断言
    HttpPost("graph/slide/verify", { captchaId: this.state.captchaId, userX: String(userX) })
      .then(function (res) {
        if (that._unmounted) return;
        var ok = !!(res.data && res.data.code === 200 && res.data.data && res.data.data.valid === true);
        that.setState({
          dragging: false,
          success: ok,
          verified: ok,
          currentX: ok ? that.state.currentX : 0,
          // 失败：后端已一次性消费 captchaId（防枚举），需重新拉取素材；保留失败文案，点击重试
          captchaId: ok ? that.state.captchaId : "",
        });
        if (that.props.onVerify) that.props.onVerify(ok);
      })
      .catch(function () {
        if (that._unmounted) return;
        that.setState({
          dragging: false,
          success: false,
          verified: false,
          currentX: 0,
          captchaId: "",
        });
        if (that.props.onVerify) that.props.onVerify(false);
      });
  };

  detachDocListeners() {
    document.removeEventListener("mousemove", this.onDocMove, false);
    document.removeEventListener("mouseup", this.onDocEnd);
    document.removeEventListener("touchmove", this.onDocMove, { passive: false });
    document.removeEventListener("touchend", this.onDocEnd);
  }

  render() {
    var that = this;
    var trackWidth = that.trackRef ? that.trackRef.offsetWidth : 300;
    var sliderWidth = that.sliderRef ? that.sliderRef.offsetWidth : 40;
    var maxMove = trackWidth - sliderWidth;
    var percent = maxMove > 0 ? (that.state.currentX / maxMove) * 100 : 0;
    // 轨道高度与 300x160 画布等比（见 SlideCaptcha.css height:160px），背景完整铺满不裁切
    var trackStyle = that.state.bg
      ? {
          backgroundImage: "url(" + that.state.bg + ")",
          backgroundSize: "100% 100%",
        }
      : {};
    // 拼图块随拖动移动（left = 当前拖动位移），纵向按 gapY 定位到缺口所在行
    var pieceTop = (that.state.gapY / that.state.canvasHeight) * 100;
    var statusText =
      that.state.success === true
        ? "验证通过"
        : that.state.success === false
          ? "验证失败，点击重试"
          : that.state.loadError
            ? "拼图加载失败，点击重试"
            : that.state.loading
              ? "加载拼图..."
              : "向右滑动完成验证";

    return (
      <div className="slide-captcha">
        <div
          className="slide-captcha-track"
          ref={(el) => {
            this.trackRef = el;
          }}
          style={trackStyle}
        >
          {that.state.piece && (
            <img
              className="slide-captcha-piece"
              src={that.state.piece}
              alt="拼图块"
              style={{
                position: "absolute",
                left: that.state.currentX + "px",
                top: pieceTop + "%",
                width: "44px",
                height: "44px",
                pointerEvents: "none",
              }}
            />
          )}
          <div className="slide-captcha-fill" style={{ width: percent + "%" }}></div>
          <div
            className={
              "slide-captcha-slider" +
              (that.state.success === true ? " success" : that.state.success === false ? " error" : "")
            }
            ref={(el) => {
              this.sliderRef = el;
            }}
            style={{ left: that.state.currentX + "px" }}
            onMouseDown={this.handleStart}
            onTouchStart={this.handleStart}
          >
            <span className="slide-captcha-arrow">→</span>
          </div>
        </div>
        <div
          className={
            "slide-captcha-status " +
            (that.state.success === true ? "success" : that.state.success === false ? "error" : "")
          }
          onClick={that.state.loadError || that.state.success === false ? that.loadSlide : undefined}
        >
          {statusText}
        </div>
      </div>
    );
  }
}
