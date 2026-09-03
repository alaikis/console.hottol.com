export var DateFormat=(dd)=>{
    if (dd === null || dd === undefined || dd === '') {
        return ''
    }
    let d=new Date(dd);
    if (isNaN(d.getTime())) {
        return ''
    }
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString()}`
}
