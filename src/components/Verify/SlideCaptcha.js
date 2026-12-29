import React, { Component } from "react";
import * as UI from "antd";
import "./SlideCaptcha.css";

export default class SlideCaptcha extends Component {
  constructor(props) {
    super(props);
    this.state = {
      dragging: false,
      startX: 0,
      currentX: 0,
      verified: false,
      success: null,
    };
    this.trackRef = null;
    this.sliderRef = null;
  }

  componentDidMount() {
    this.onDocMove = this.onDocMove;
    this.onDocEnd = this.onDocEnd;
  }

  componentWillUnmount() {
    document.removeEventListener("mousemove", this.onDocMove, false);
    document.removeEventListener("mouseup", this.onDocEnd);
    document.removeEventListener("touchmove", this.onDocMove, { passive: false });
    document.removeEventListener("touchend", this.onDocEnd);
  }

  handleStart = (e) => {
    if (this.state.verified) return;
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
    var clientX = e.touches ? (e.touches[0] ? e.touches[0].clientX : (e.changedTouches ? e.changedTouches[0].clientX : this.state.startX)) : e.clientX;
    var trackWidth = this.trackRef ? this.trackRef.offsetWidth : 300;
    var sliderWidth = this.sliderRef ? this.sliderRef.offsetWidth : 40;
    var maxMove = trackWidth - sliderWidth;
    var moveX = Math.max(0, Math.min(clientX - this.state.startX, maxMove));
    this.setState({ currentX: moveX });
  };

  onDocEnd = (e) => {
    if (!this.state.dragging) return;
    this.detachDocListeners();
    var trackWidth = this.trackRef ? this.trackRef.offsetWidth : 300;
    var sliderWidth = this.sliderRef ? this.sliderRef.offsetWidth : 40;
    var maxMove = trackWidth - sliderWidth;
    var threshold = maxMove * 0.9;
    var success = this.state.currentX >= threshold;
    if (success) {
      this.setState({ dragging: false, success: true, verified: true });
      if (this.props.onVerify) this.props.onVerify(true);
    } else {
      // 失败复位：滑块归位、清空填充，与「请重试」文案一致
      this.setState({ dragging: false, success: false, verified: false, currentX: 0 });
      if (this.props.onVerify) this.props.onVerify(false);
    }
  };

  detachDocListeners() {
    document.removeEventListener("mousemove", this.onDocMove, false);
    document.removeEventListener("mouseup", this.onDocEnd);
    document.removeEventListener("touchmove", this.onDocMove, { passive: false });
    document.removeEventListener("touchend", this.onDocEnd);
  }

  render() {
    var trackWidth = this.trackRef ? this.trackRef.offsetWidth : 300;
    var sliderWidth = this.sliderRef ? this.sliderRef.offsetWidth : 40;
    var maxMove = trackWidth - sliderWidth;
    var percent = maxMove > 0 ? (this.state.currentX / maxMove) * 100 : 0;
    var statusText =
      this.state.success === true
        ? "验证通过"
        : this.state.success === false
          ? "验证失败，请重试"
          : "向右滑动完成验证";

    return (
      <div className="slide-captcha">
        <div
          className="slide-captcha-track"
          ref={(el) => {
            this.trackRef = el;
          }}
        >
          <div className="slide-captcha-fill" style={{ width: percent + "%" }}></div>
          <div
            className={"slide-captcha-slider" + (this.state.success === true ? " success" : this.state.success === false ? " error" : "")}
            ref={(el) => {
              this.sliderRef = el;
            }}
            style={{ left: this.state.currentX + "px" }}
            onMouseDown={this.handleStart}
            onTouchStart={this.handleStart}
          >
            <span className="slide-captcha-arrow">→</span>
          </div>
        </div>
        <div
          className={
            "slide-captcha-status " + (this.state.success === true ? "success" : this.state.success === false ? "error" : "")
          }
        >
          {statusText}
        </div>
      </div>
    );
  }
}
