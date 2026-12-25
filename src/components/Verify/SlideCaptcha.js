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

  handleStart = (e) => {
    if (this.state.verified) return;
    var clientX = e.touches ? e.touches[0].clientX : e.clientX;
    this.setState({ dragging: true, startX: clientX, currentX: 0 });
  };

  handleMove = (e) => {
    if (!this.state.dragging) return;
    e.preventDefault();
    var clientX = e.touches ? e.touches[0].clientX : e.clientX;
    var trackWidth = this.trackRef ? this.trackRef.offsetWidth : 300;
    var sliderWidth = this.sliderRef ? this.sliderRef.offsetWidth : 40;
    var maxMove = trackWidth - sliderWidth;
    var moveX = Math.max(0, Math.min(clientX - this.state.startX, maxMove));
    this.setState({ currentX: moveX });
  };

  handleEnd = () => {
    if (!this.state.dragging) return;
    this.setState({ dragging: false });
    var trackWidth = this.trackRef ? this.trackRef.offsetWidth : 300;
    var sliderWidth = this.sliderRef ? this.sliderRef.offsetWidth : 40;
    var maxMove = trackWidth - sliderWidth;
    var threshold = maxMove * 0.9;
    var success = this.state.currentX >= threshold;
    this.setState({ success: success, verified: success });
    if (success && this.props.onVerify) {
      this.props.onVerify(true);
    } else if (!success && this.props.onVerify) {
      this.props.onVerify(false);
    }
  };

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
            onMouseMove={this.handleMove}
            onMouseUp={this.handleEnd}
            onTouchStart={this.handleStart}
            onTouchMove={this.handleMove}
            onTouchEnd={this.handleEnd}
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
