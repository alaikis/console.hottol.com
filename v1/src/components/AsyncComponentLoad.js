import React from 'react';

export const asyncComponent = loadComponent => {

    class AsyncComponent extends React.Component {
        constructor(...args){
            super(...args);
            this.state = {
                Component: null,
                error: null,
            };
            this._isMounted = false;
        }
        componentDidMount() {
            this._isMounted = true;
            if (this.state.Component || this.state.error) return;
            loadComponent()
                .then(module => module.default ? module.default : module)
                .then(Component => {
                    if (!this._isMounted) return;
                    this.setState({ Component });
                })
                .catch(error => {
                    if (!this._isMounted) return;
                    console.error('cannot load Component in <AsyncComponent>', error);
                    this.setState({ error });
                });
        }
        componentWillUnmount() {
            this._isMounted = false;
        }
        render(){
            const { Component, error } = this.state;
            if (error) {
                return <div style={{ padding: 40, textAlign: 'center' }}>页面加载失败，请刷新重试</div>;
            }
            return (Component) ? <Component {...this.props} /> : null;
        }
    }
    return AsyncComponent;
};
