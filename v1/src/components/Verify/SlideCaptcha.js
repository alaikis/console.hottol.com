import React, { Component } from "react";
import * as UI from "antd";
import HttpPost from "../../utils/request";
import "./SlideCaptcha.css";

// 滑动拼图验证：前端拖动 + 后端核验（/graph/slide 拉素材，/graph/slide/verify 判定）。
// 后端按 300 基准画布生成缺口，gapX 为缺口在 300 基准下的 x 偏移；前端拖动 x 需换算回
// 300 基准的 userX 提交，后端比对 |userX - gapX| <= 12 则签发 captcha_verified 标记。
export default class SlideCaptcha extends Component {
  constructor(props) {
    super(props);
    this.state = {
      dragging: false,
      startX: 0,
      currentX: 0,
      verified: false,
      success: null,
      // 后端拼图素材
      captchaId: "",
      bg: "",
      piece: "",
      gapX: 0,
      gapY: 0,
      loading: true,
      // 后端核验基准画布宽度
      canvasWidth: 300,
    };
    this.trackRef = null;
    this.sliderRef = null;
  }

  componentDidMount() {
    this.onDocMove = this.onDocMove;
    this.onDocEnd = this.onDocEnd;
    this.loadSlide();
  }

  componentWillUnmount() {
    document.removeEventListener("mousemove", this.onDocMove, false);
    document.removeEventListener("mouseup", this.onDocEnd);
    document.removeEventListener("touchmove", this.onDocMove, { passive: false });
    document.removeEventListener("touchend", this.onDocEnd);
  }

  // 拉取滑动拼图素材（后端 /graph/slide，Task 3 已加 POST 路由，用现有 HttpPost 调用）
  loadSlide = () => {
    var that = this;
    HttpPost("graph/slide", {})
      .then(function (res) {
        if (res.data && res.data.code === 200 && res.data.data) {
          var d = res.data.data;
          that.setState({
            captchaId: d.captchaId || "",
            bg: d.bg || "",
            piece: d.piece || "",
            gapX: typeof d.gapX === "number" ? d.gapX : 0,
            gapY: typeof d.gapY === "number" ? d.gapY : 0,
            loading: false,
          });
        } else {
          that.setState({ loading: false });
        }
      })
      .catch(function () {
        that.setState({ loading: false });
      });
  };

  handleStart = (e) => {
    if (this.state.verified || this.state.loading) return;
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
    var trackWidth = this.trackRef ? this.trackRef.offsetWidth : 300;
    var sliderWidth = this.sliderRef ? this.sliderRef.offsetWidth : 40;
    var maxMove = trackWidth - sliderWidth;
    // 把前端拖动 x 换算为 300 基准画布的 userX（后端 gapX 即 300 基准）
    var userX = Math.round((this.state.currentX / Math.max(maxMove, 1)) * this.state.canvasWidth);
    // 提交后端核验：按 /graph/slide/verify 返回的 valid 决定成功/失败，而非前端阈值判定
    HttpPost("graph/slide/verify", { captchaId: this.state.captchaId, userX: userX })
      .then(function (res) {
        var ok = !!(res.data && res.data.code === 200 && res.data.data && res.data.data.valid === true);
        that.setState({
          dragging: false,
          success: ok,
          verified: ok,
          currentX: ok ? that.state.currentX : 0,
        });
        if (that.props.onVerify) that.props.onVerify(ok);
        if (!ok) that.loadSlide(); // 失败刷新拼图重试
      })
      .catch(function () {
        that.setState({
          dragging: false,
          success: false,
          verified: false,
          currentX: 0,
        });
        if (that.props.onVerify) that.props.onVerify(false);
        that.loadSlide();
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
    var trackWidth = this.trackRef ? this.trackRef.offsetWidth : 300;
    var sliderWidth = this.sliderRef ? this.sliderRef.offsetWidth : 40;
    var maxMove = trackWidth - sliderWidth;
    var percent = maxMove > 0 ? (that.state.currentX / maxMove) * 100 : 0;
    // 真实拼图背景（后端 base64），未加载时回退占位轨道
    var trackStyle = that.state.bg
      ? {
          backgroundImage: "url(" + that.state.bg + ")",
          backgroundSize: "cover",
        }
      : {};
    // 拼图块按 gapX（300 基准）等比缩放到当前轨道宽度
    var pieceLeft =
      that.state.bg && that.state.gapX > 0
        ? (that.state.gapX / that.state.canvasWidth) * trackWidth
        : 0;
    var statusText =
      that.state.success === true
        ? "验证通过"
        : that.state.success === false
          ? "验证失败，请重试"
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
                left: pieceLeft + "px",
                top: 0,
                width: "44px",
                height: "40px",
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
        >
          {statusText}
        </div>
      </div>
    );
  }
}
