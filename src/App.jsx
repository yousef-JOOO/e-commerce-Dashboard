
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import './App.css'
import Login from './pages/Login'
import DashboardLayout from './components/DashboardLayout'
import DashboardPage from './pages/DashboardPage';
import UsersPage from './pages/UsersPage';
import ProductsPage from './pages/Product/ProductsPage'
import Setting from './pages/SettingPage'
import AddProduct from './pages/Product/AddProduct';
import OrdersPage from './pages/OrdersPage'
import CartsPage from './pages/CartPage';

function App() {

  return (
    <>
      <BrowserRouter>
        
        <Routes>
          <Route path='/login' element={<Login/>}/>
          <Route path='/' element={<DashboardLayout />}>
            <Route path='dashboard' element={<DashboardPage/>}/>
            <Route path='users' element={<UsersPage/>}/>
            <Route path='products' element={<ProductsPage/>}>
              <Route path='products' element={<ProductsPage/>}/>
            </Route>
            <Route path='products/add' element={<AddProduct/>}/>
            <Route path='orders' element={<OrdersPage/>}/>
            <Route path='carts' element={<CartsPage/>}/>
            <Route path='settings'element={<Setting/>}/>
          </Route>
          
          
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
