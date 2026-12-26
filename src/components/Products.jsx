import { mobile } from "../responsive"
import { useEffect, useMemo, useState } from "react"
import styled from "styled-components"
import Product from "./Product"
import axios from "axios"

const Container=styled.div`
    padding:20px;
    display:flex;
    flex-wrap:wrap;
    justify-content: center;
    ${mobile`padding:8px;`}
`
const Show=styled.div`
top:0;
  display: flex;  align-items: center; justify-content: space-around;
  width: 100%;
    ${mobile`flex-direction:column;`}
`
const NoProducts=styled.div`
  font-size: 2rem;
  font-weight: bold;
    ${mobile`font-size:1.1rem; text-align:center; padding:1rem;`}
`
const Image=styled.img`
  height: 20rem;
  object-fit:cover;
    ${mobile`height:12rem;`}
`
//grey cards in the size of real ones , so nothing jumps when the products arrive
const Placeholder=styled.div`
  flex:4;
  margin:5px;
  min-width:15rem;
  max-width:20rem;
  aspect-ratio:8/9;
  background-color:#f6eeee;
  animation:pulse 1.4s ease-in-out infinite alternate;
  @keyframes pulse{
    to{ opacity:0.5; }
  }
  ${mobile`min-width:42%; max-width:48%; margin:4px;`}
`

//products already seen are shown at once when coming back , then refreshed quietly
const seen=new Map();

const sorters={
  newest:(a,b)=>new Date(b.createdAt)-new Date(a.createdAt),
  asc:(a,b)=>a.price-b.price,
  desc:(a,b)=>b.price-a.price,
}

const Products = ({cat,filters,sort,home,hasFilter}) => {
  const url=process.env.REACT_APP_BASE_URL+(cat?`/products?category=${cat}`:"/products/");
  const [result,setResult]=useState({url,products:seen.get(url),failed:false});

  useEffect(()=>{
    let current=true;   //ignore a slow answer for a page that was already left
    axios.get(url)
      .then(res=>{
        seen.set(url,res.data);
        if(current) setResult({url,products:res.data,failed:false});
      })
      .catch(()=>{
        if(current) setResult({url,products:seen.get(url),failed:!seen.has(url)});
      });
    return ()=>{ current=false; }
  },[url])

  //while a new category loads , don't keep showing the previous one
  const products=result.url===url?result.products:seen.get(url);
  const failed=result.url===url && result.failed;

  const shown=useMemo(()=>{
    if(!products) return [];
    if(home) return products.slice(0,8);
    return products
      .filter(item=>Object.entries(filters).every(([key,value])=>item[key].includes(value)))
      .sort(sorters[sort] || sorters.newest);
  },[products,filters,sort,home])

  return (
    <Container>
          {shown.map(item=><Product key={item._id} item={item}/>)}
          {!products && !failed && Array.from({length:8},(_,i)=><Placeholder key={i}/>)}
          {failed && <NoProducts>Could not load products. Please refresh the page.</NoProducts>}
          {products && !shown.length && (hasFilter?
            <Show>
              <Image src='https://media.tenor.com/-A9wmSn8SpQAAAAi/fashion-animation.gif' alt=""/>
                <NoProducts>No products according to applied filter <br/> Please remove filters and try again ! </NoProducts>
            </Show>
            :<NoProducts>No products here yet.</NoProducts>)
          }
    </Container>
  )
}

export default Products;
