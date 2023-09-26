import React from "react";
export default class PageHeader extends React.Component{
    constructor(props) {
        super(props);
    }
    render() {
        return (
            <div style={{width:'100%'}}>
                <h2>{this.props.title}</h2>
                <small>{this.props.subTitle}</small>
            </div>
        )
    }
}
