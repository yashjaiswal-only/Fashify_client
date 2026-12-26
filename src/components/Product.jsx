import { mobile } from "../responsive"
import styled from "styled-components"
import ShoppingCartOutlined from '@mui/icons-material/ShoppingCartOutlined';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderOutlined from '@mui/icons-material/FavoriteBorderOutlined'
import SearchOutlined from '@mui/icons-material/SearchOutlined'

import {Link, useNavigate} from "react-router-dom"
import { Tooltip } from "@mui/material";
import { memo } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import { addToCart, addToList, deleteFromList } from "../redux/apiCalls";
// semicolon's are must in css

const Circle=styled.div`
    width:70%;
    height:70%;
    border-radius:50%;
    background-color:white;
    position:absolute;
`
const Image=styled.img`
    width:80%;
    height:80%;
    transition:transform 0.8s ease;
    z-index:2;

`
const Info=styled.div`
    opacity:0;
    width:100%;
    height:100%;
    position:absolute;
    top:0;
    left:0;
    background-color:rgba(0,0,0,0.2);
    z-index:3;
    display:flex;
    align-items: center;
    justify-content: center;
    transition:opacity 0.5s ease;
    cursor:pointer;
    ${mobile`opacity:1; background-color:transparent; align-items:flex-end;`}
`
const Icon=styled.div`
    width:40px;
    height:40px;
    border-radius:50%;
    background-color:white;
    display:flex;
    align-items: center;
    justify-content: center;
    margin:10px;
    &:hover{
        background-color:#e9f5f5;
        transform:scale(1.3);
        transition:all 0.5s ease;
    }
    ${mobile`width:36px; height:36px; margin:6px 4px; box-shadow:0 1px 4px rgba(0,0,0,0.3);`}
`

const Container=styled.div`
    flex:4;
    margin:5px;
    min-width:15rem;
    max-width:20rem;
    aspect-ratio: 8/9;
    /* height:20rem;  */
    display:flex;
    align-items: center;
    justify-content: center;
    background-color:#fff8f8;
    position:relative;
    -webkit-box-shadow: 0px 0px 10px -10px rgba(0, 0, 0, 0.75);
    box-shadow: 0px 0px 15px -10px rgba(0, 0, 0, 0.75);
    &:hover ${Image}{
        transform:scale(1.18);
    }
    &:hover ${Info}{
        opacity:1;  
    }
    /* changing style of another component on hovering on another  */
    ${mobile`min-width:42%; max-width:48%; margin:4px;`}
`
const Product = ({item}) => {
    //read only what this card shows , so a change to another product doesn't redraw it
    const user=useSelector(state=>state.user?state.user.currentUser:null);
    const fav=useSelector(state=>state.list.products.some(p=>p.productId===item._id));
    const store=useStore();     //the cart and list are read when clicked
    const dispatch=useDispatch();
    const navigate=useNavigate();
    const openProduct=(e)=>{   //tapping the picture opens the product , the icons keep their own actions
        if(e.target===e.currentTarget) navigate(`/product/${item._id}`);
    }

    const handleClick=()=>{
        if(!user) return ;
        const {products,total}=store.getState().cart;
        const choosenProduct={
            stamp:new Date().getSeconds()+new Date().getTime()+item._id,//to differentiate 2 products added seperately
            productId:item._id,
            title:item.title,
            img:item.img,
            color:item.color[0],
            size:item.size[0],
            price:item.price,
            quantity:1
        };
        addToCart(dispatch,user._id,[...products,choosenProduct],total+item.price,user.accessToken);
    }
    const favourite=()=>{
        if(!user) return ;
        const choosenProduct={
            productId:item._id,
            title:item.title,
            img:item.img,
            color:item.color[0],
            size:item.size[0],
            price:item.price,
        };
        addToList(dispatch,user._id,[...store.getState().list.products,choosenProduct],user.accessToken);
    }
    const unfavourite=()=>{
        if(!user) return ;
        const updatedProducts=store.getState().list.products.filter(p=>p.productId!==item._id);
        deleteFromList(dispatch,user._id,updatedProducts,user.accessToken);
    }
    const tip=text=><span style={{fontSize:'15px'}}>{text}</span>;
  return (
    <Container>
        <Circle />
        <Image src={item.img} alt={item.title} loading="lazy" decoding="async"/> 
        <Info onClick={openProduct}>
            <Icon>
                <Tooltip title={tip(user?'Add to Cart':'Login to add to cart')}>
                <ShoppingCartOutlined onClick={handleClick}/>
                </Tooltip>
            </Icon>
            <Icon>
                <Link to={`/product/${item._id}`} className='link'>
                <Tooltip title={tip('Look Out')}><SearchOutlined /></Tooltip>
                </Link>
            </Icon>
            <Icon>
                <Tooltip title={tip(!user?'Login to add to Wishlist':fav?'Remove from Wishlist':'Add to Wishlist')}>
                {fav?<FavoriteIcon sx={{color:"red"}} onClick={unfavourite}/>
                    :<FavoriteBorderOutlined onClick={favourite}/>}
                </Tooltip>
            </Icon>
        </Info>
    </Container>
  )
}

export default memo(Product)
