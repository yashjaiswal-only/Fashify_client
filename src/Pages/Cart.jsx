import { mobile } from "../responsive"
import styled from "styled-components"
import Add from '@mui/icons-material/Add'
import Remove from '@mui/icons-material/Remove'
import Delete from '@mui/icons-material/Delete'
import { useDispatch, useSelector, useStore } from "react-redux"
import { useEffect, useState } from "react"
import {Link, useNavigate} from "react-router-dom"
import { changeCart } from "../redux/apiCalls"
import { Tooltip } from "@mui/material"
import Checkout from "../components/Checkout"
import { getPaypalId } from "../paypalSdk"

const MAX_QUANTITY=10;  //same limit as the backend

const Cart = () => {
    const cart = useSelector(state=>state.cart)
    const user= useSelector(state=>state.user?state.user.currentUser:state.user)
    const list=useSelector(state=>state.list)
    const orders=useSelector(state=>state.order?state.order.orders:state.order);

    const dispatch=useDispatch();
    const store=useStore();
    const navigate= useNavigate();
    const [pay,setPay]=useState(false);

    //always start from the newest cart , so quick clicks all count
    const updateCart=(change)=>{
        if(!user) return ;
        changeCart(dispatch,user,change(store.getState().cart.products));
    }
    const deleteProduct=(stamp)=>updateCart(products=>products.filter(p=>p.stamp!==stamp));
    const handleQuantity=(stamp,step)=>updateCart(products=>products.map(p=>
        p.stamp===stamp?{...p,quantity:Math.min(MAX_QUANTITY,Math.max(1,p.quantity+step))}:p
    ));
    const continueShopping=()=>{
        navigate(-1);
    }
    const checkout=()=>{
        if(cart.products.length) setPay(true);
    }

    //ask for PayPal early so it is ready by checkout
    const hasProducts=Boolean(cart && cart.products.length);
    useEffect(()=>{
        if(hasProducts) getPaypalId().catch(()=>{});    //checkout shows the problem if it stays
    },[hasProducts])

    //to get to top on rendering
    useEffect(() => {
        window.scrollTo(0, 0)
    }, [])

  return (
    <Container style={pay?{height:'100vh',overflow:'hidden'}:{}}>
        {pay && <Checkout onClose={()=>setPay(false)}/>}
        <Wrapper>
            <Title>YOUR BAG</Title>
            <Top>
                <TopButton onClick={continueShopping}>CONTINUE SHOPPING</TopButton>
                <TopTexts>
                    <TopText><Link className="link" to='/orders'>Your Orders ({orders?orders.length:0})</Link></TopText>
                    <TopText><Link className="link" to='/wishlist'>Your Wishlist ({list?list.count:0})</Link></TopText>
                </TopTexts>
                <TopButton type="filled" onClick={checkout}>CHECKOUT NOW</TopButton>
            </Top>
            <Bottom> 
                <Info>
                    {/* cart hi na ho ya fir cart me product na ho product ki length zero ho */}
                    {(!cart || !cart.products.length)?
                        <Empty><img src='https://media3.giphy.com/media/ZgTR3UQ9XAWDvqy9jv/giphy.gif?cid=ecf05e47qz6j91e2q09taunficy2vuit86oyl1qvja18uzb6&rid=giphy.gif&ct=g' /> 
                        <NoOrders>Your Cart is empty ! </NoOrders></Empty>
                    :null} 
                    {/* use real conditional operator for conditional render , not and or */}
                    {(cart && cart.products.length)?cart.products.map((product)=>(
                        <Product key={product.stamp}>
                        <ProductDetail>
                            <Image src={product.img} />
                            <Details>
                            <ProductName>
                                <b>Product:</b> {product.title}
                            </ProductName>
                            <ProductId>
                                <b>ID:</b> {product.productId}
                            </ProductId>
                            <ProductColor color={product.color} />
                            <ProductSize>
                                <b>Size:</b> {product.size}
                            </ProductSize>
                            </Details>
                        </ProductDetail>
                        <PriceDetail>
                            <ProductAmountContainer>
                                <QuantityButton aria-label="One less" disabled={product.quantity<=1} onClick={()=>handleQuantity(product.stamp,-1)}><Remove/></QuantityButton>
                                <ProductAmount>{product.quantity}</ProductAmount>
                                <QuantityButton aria-label="One more" disabled={product.quantity>=MAX_QUANTITY} onClick={()=>handleQuantity(product.stamp,1)}><Add/></QuantityButton>
                            </ProductAmountContainer>
                            <ProductPrice>$ {product.price*product.quantity}</ProductPrice>
                        </PriceDetail>
                            <DeleteIcon>
                                <Tooltip title="Remove from cart">
                                    <Delete  onClick={()=>deleteProduct(product.stamp)} />
                                </Tooltip>
                            </DeleteIcon>
                        </Product>
                        )):null}
                    <Hr />
                    
                </Info>
                
                {(cart && cart.products.length)?
                    <Summary>
                        <SummaryTitle>ORDER SUMMARY</SummaryTitle>
                        <SummaryItem>
                        <SummaryItemText>Subtotal</SummaryItemText>
                        <SummaryItemPrice>$ {cart.total}</SummaryItemPrice>
                        </SummaryItem>
                        <SummaryItem>
                        <SummaryItemText>Estimated Shipping</SummaryItemText>
                        <SummaryItemPrice>$ 5.90</SummaryItemPrice>
                        </SummaryItem>
                        <SummaryItem>
                        <SummaryItemText>Shipping Discount</SummaryItemText>
                        <SummaryItemPrice>$ -5.90</SummaryItemPrice>
                        </SummaryItem>
                        <SummaryItem type="total">
                        <SummaryItemText>Total</SummaryItemText>
                        <SummaryItemPrice>$ {cart.total}</SummaryItemPrice>
                        </SummaryItem>
                        <Button onClick={checkout}>CHECKOUT NOW</Button>
                    </Summary>
                :null}
            </Bottom>
        </Wrapper>
    </Container>
  )
}

const Empty =styled.div`
  display: flex;
  justify-content: space-around;
    ${mobile`flex-direction:column; align-items:center;`}
`
const NoOrders=styled.div`
  display: flex;
  align-items: center;
  font-size: 2rem;
  font-weight: 600;
    ${mobile`font-size:1.3rem;`}
`
const Container =styled.div`
`
const Wrapper =styled.div`
    padding: 20px;
    ${mobile`padding:1rem;`}
`
const Title =styled.h1`
    font-weight: 300;
    text-align: center;

`
const Top =styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px;
    ${mobile`flex-wrap:wrap; padding:1rem 0; gap:1rem;`}
`
const TopButton =styled.button`
    padding: 10px;
    font-weight: 600;
    cursor:pointer;
    border:${props=>props.type==="filled" && "none"};
    background-color:${props=>props.type==="filled"?"black":"transparent"};
    color:${props=>props.type==="filled" && "white"};
    ${mobile`font-size:0.8rem;`}
`
const TopTexts=styled.div`
    ${mobile`order:3; width:100%; text-align:center;`}
`
const TopText=styled.span`
    text-decoration: underline;
    cursor: pointer;
    margin:0px 10px;
`
const Bottom=styled.div`
    display: flex;
    justify-content: space-between;
    ${mobile`flex-direction:column;`}
`
const Info=styled.div`
    flex:3;
`
const Product=styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    ${mobile`flex-wrap:wrap; padding:1rem 0; border-bottom:1px solid #eee;`}
`
const ProductDetail=styled.div`
    flex:4;
    display: flex;
    ${mobile`flex:1 1 100%;`}
`
const Image=styled.img`
    width:200px;
    ${mobile`width:100px; object-fit:contain;`}
`
const Details=styled.div`
    padding: 20px;
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    ${mobile`padding:0 0 0 1rem; gap:0.4rem; word-break:break-word;`}
`
const ProductName=styled.span``
const ProductId=styled.span``
const ProductColor=styled.div`
    width:20px;
    height:20px;
    border:1px solid #999;
    border-radius:50%;
    background-color: ${props=>props.color};
`
const ProductSize=styled.span``
const PriceDetail=styled.div`
    flex:2;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    ${mobile`flex:1; flex-direction:row; justify-content:space-between; padding:0.75rem 1rem 0 0;`}
`
const ProductAmountContainer=styled.div`
    display: flex;
    align-items: center;
    margin-bottom: 20px;
    ${mobile`margin-bottom:0;`}
`
const QuantityButton=styled.button`
    display:flex;
    padding:6px;
    border:none;
    background:none;
    color:inherit;
    cursor:pointer;
    &:disabled{
        opacity:0.3;
        cursor:default;
    }
`
const ProductAmount=styled.div`
    font-size: 24px;
    margin: 5px;
`
const ProductPrice=styled.div`
    font-size: 30px;
    font-weight: 300;
    ${mobile`font-size:1.4rem;`}
`
const DeleteIcon=styled.div`
    flex:1;
    cursor:pointer;
    ${mobile`flex:none; padding-top:0.75rem;`}
`
const Hr = styled.hr`
  background-color: #eee;
  border: none;
  height: 1px;
`;

const Summary = styled.div`
  flex: 1;
  border: 0.5px solid lightgray;
  border-radius: 10px;
  padding: 20px;
  height: 50vh;
    ${mobile`height:auto; margin-top:1rem;`}
`;

const SummaryTitle = styled.h1`
  font-weight: 200;
`;

const SummaryItem = styled.div`
  margin: 30px 0px;
  display: flex;
  justify-content: space-between;
  font-weight: ${(props) => props.type === "total" && "500"};
  font-size: ${(props) => props.type === "total" && "24px"};
    ${mobile`margin:1rem 0;`}
`;

const SummaryItemText = styled.span``;

const SummaryItemPrice = styled.span``;

const Button = styled.button`
  width: 100%;
  padding: 10px;
  background-color: black;
  color: white;
  font-weight: 600;
  cursor:pointer;
`;


export default Cart
