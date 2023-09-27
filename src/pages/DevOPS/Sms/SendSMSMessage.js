import React,{Component} from "react";
import * as ui from 'antd'
import HttpPost from "../../../utils/request";
import * as load from "../../../utils/loading";

const {TextArea} =ui.Input
const {Option} = ui.Select

export default class SendSMSMessage extends Component{
    constructor() {
        super();
        this.state={
            countrys: [],
            handingLoading: false
        }
    }
    componentDidMount() {
        
    }

    /**
     * 获得可用渠道
     */
    getGraphs = () =>{
        var that = this
        var para = {}
        para.pageNumber = 1
        para.pageSize = 10000
        HttpPost("merchant/smsapplist",para).then(resp=>{
            that.setState({
                graphs: resp.data.data.data
            })
        })
    }

    
    render() {
        var that = this
        
        return (
            <div>
                
            </div>
        );
    }
}