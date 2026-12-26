import React,{useState} from 'react';
import Layout from './layout/Layout'
import ErrorBoundary from './components/ErrorBoundary'
import './style.css';

function App() {
  const [globalData,setGlobalData] = useState({
    sideWidth: "46px"
  })
  return (
    <ErrorBoundary>
      <Layout globalData={globalData} setGlobalData={setGlobalData} />
    </ErrorBoundary>
  );
}

export default App;
