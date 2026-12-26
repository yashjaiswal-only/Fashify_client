import React, { useEffect } from 'react'
import Categories from '../components/Categories'
import Newsletter from '../components/Newsletter'
import Products from '../components/Products'
import Slider from '../components/Slider'

const Home = () => {

  //to get to top on rendering
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <div>
        <Slider />
        <Categories/>
        <Products home={true}/>
        <Newsletter/>
    </div>
  )
}

export default Home
