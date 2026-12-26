import { mobile } from "../responsive"
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import { useEffect, useState } from 'react'
import styled from 'styled-components'
import { sliderItems } from '../data'
import {Link} from 'react-router-dom'
const Container = styled.div`
    width:100%;
    height:100vh;
    display:flex;
    position:relative;
    overflow:hidden;
    ${mobile`height:80vh; min-height:480px;`}
`
const Arrow = styled.div`
    width:50px;
    height:50px;
    border-radius:50%;
    background-color: black ;
    color:white;
    display:flex;
    justify-content: center;
    align-items: center;
    position:absolute;
    top:0;
    bottom :0;
    margin:auto;
    left:${props=>props.direction==='left' && "10px"};
    right:${props=>props.direction==='right' && "10px"};
    cursor:pointer;
    opacity:0.1;
    z-index:2;
    ${mobile`width:40px; height:40px; opacity:0.3;`}
`

const Wrapper=styled.div`
  height:100%;
  display:flex;
  transition: transform 0.8s ease;
  will-change:transform;
  @media (prefers-reduced-motion:reduce){
    transition:none;
  }
`
const Slide=styled.div`
    width:100vw;
    height:100vh;
    display:flex;
    align-items: center;
    background-color:#${props=>props.bg};
    ${mobile`height:80vh; min-height:480px; flex-direction:column;`}
`
const ImgContainer=styled.div`
    /* left:10px; */
    height:100%;
    flex:1;
    ${mobile`flex:1; min-height:0; height:auto; width:100%; text-align:center;`}
`
const InfoContainer=styled.div`
    left:10px;
    flex:1;
    padding:50px;
    ${mobile`flex:none; padding:1rem 2rem 2.5rem; text-align:center;`}
`
const Image=styled.img`
    height:80%;
    ${mobile`height:100%; max-width:100%; object-fit:contain;`}
`
const Title=styled.h1`
    font-size:70px;
    ${mobile`font-size:2.2rem;`}
`
const Desc=styled.p`
    margin:50px 0px;
    font-size:20px;
    letter-spacing:3px;
    ${mobile`margin:1rem 0; font-size:1rem; letter-spacing:1px;`}
`
const Button=styled.button`
    padding:10px;
    font-size:20px;
    background-color:transparent;
    cursor:pointer;
    ${mobile`font-size:1rem;`}
`
const Slider = () => {
  const [slideIndex,setSlideIndex]=useState(0);
  const [buttonClicked,setButtonClicked]=useState(false);
  const count=sliderItems.length;
  const handleClick=(direction)=>{
    setButtonClicked(true);
    setSlideIndex(i=>(i+(direction==='left'?-1:1)+count)%count);
  }

  useEffect(()=>{
    if(buttonClicked) return ;
    const timer=setInterval(()=>{
      if(!document.hidden) setSlideIndex(i=>(i+1)%count);   //rest while the tab is in the background
    },5000);
    return ()=>clearInterval(timer);    //stop when leaving the page
  },[buttonClicked,count])

  return (
    <Container>
      <Arrow direction="left" onClick={()=>handleClick('left')}>
        {/* <ArrowLeft /> */}
        <ArrowBackIosNewIcon/>
      </Arrow>
      <Wrapper style={{transform:`translateX(${slideIndex*-100}vw)`}}>
          {sliderItems.map((item)=>(
             <Slide key={item.id} bg={item.bg}>
                <ImgContainer>
                    <Image src={item.img} alt="" decoding="async"/>
                </ImgContainer>
                <InfoContainer>
                    <Title>{item.title}</Title>
                    <Desc>{item.desc}</Desc>
                    <Link to="/products">
                    <Button>SHOP NOW</Button>
                    </Link>
                </InfoContainer>
              </Slide>
          ))}
      </Wrapper>
      <Arrow direction="right" onClick={()=>handleClick('right')}>
        {/* <ArrowRight /> */}
        <ArrowForwardIosIcon/>
      </Arrow>
    </Container>
  )
}

export default Slider
