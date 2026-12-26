import { lazy, Suspense, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
} from "react-router-dom";
import Home from "./Pages/Home";
import Layout from "./components/Layout";
import './App.css'

//these pages are downloaded only when needed , so the first visit stays light
const loadProductList=()=>import("./Pages/ProductList");
const loadProduct=()=>import("./Pages/Product");
const ProductList=lazy(loadProductList);
const Product=lazy(loadProduct);
const Cart=lazy(()=>import("./Pages/Cart"));
const Wishlist=lazy(()=>import("./Pages/Wishlist"));
const Login=lazy(()=>import("./Pages/Login"));
const Register=lazy(()=>import("./Pages/Register"));
const Profile=lazy(()=>import("./Pages/Profile"));
const Orders=lazy(()=>import("./Pages/Orders"));
const PaypalReturn=lazy(()=>import("./Pages/PaypalReturn"));
const Invoice=lazy(()=>import("./Pages/Invoice"));

const App = () => {
  //fetch the pages people open next once the first page has settled
  useEffect(()=>{
    const timer=setTimeout(()=>{
      loadProductList().catch(()=>{});
      loadProduct().catch(()=>{});
    },2000);
    return ()=>clearTimeout(timer);
  },[])

  return (
    <Router>
      <Suspense fallback={null}>
      <Routes>
        <Route element={<Layout/>}>
          <Route path="/" element={<Home/>}  />
          <Route path="/products" element={<ProductList/>}  />
          <Route path="/products/:category" element={<ProductList/>}  />
          <Route path="/product/:id" element={<Product/>}  />
          <Route path="/cart" element={<Cart/>}  />
          <Route path="/wishlist" element={<Wishlist/>}  />
          <Route path="/profile" element={<Profile/>} />
          <Route path="/orders" element={<Orders/>} />
          <Route path="/paypal/return" element={<PaypalReturn/>} />
        </Route>
        <Route path="/orders/:id/invoice" element={<Invoice/>} />
        <Route path="/login" element={<Login />}  />
        <Route path="/register" element={<Register/>} />
      </Routes>
      </Suspense>
    </Router>
  )
};

export default App;
