import { Suspense, useEffect } from "react"
import { Outlet, useLocation } from "react-router-dom"
import styled from "styled-components"
import Navbar from "./Navbar"
import Announcement from "./Announcement"
import Footer from "./Footer"

const Main=styled.main`
    min-height:80vh;
`
//the header and footer stay in place while only the page in the middle changes
const Layout = () => {
    const {pathname}=useLocation();
    useEffect(()=>{
        window.scrollTo(0,0);
    },[pathname])

  return (
    <>
        <Navbar/>
        <Announcement/>
        <Main>
            <Suspense fallback={null}>
                <Outlet/>
            </Suspense>
        </Main>
        <Footer/>
    </>
  )
}

export default Layout
