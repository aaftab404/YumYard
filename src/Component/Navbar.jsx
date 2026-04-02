import React, { useState, useContext } from 'react';
import { IoSearch } from "react-icons/io5";
import { FaBasketShopping } from "react-icons/fa6";
import { GiHamburgerMenu } from "react-icons/gi";
import { RiAccountCircleFill } from "react-icons/ri";
import { Link } from 'react-router-dom';
import { StoreContext } from '../Context/StoreContext';
import { MdAccountCircle } from "react-icons/md";
import Logout from "./Logout"

const Navbar = ({ setShowLogin }) => {
    const [menu, setMenu] = useState("Home");
    const [hame, setHame] = useState(false);
    const [showLogout, setShowLogout] = useState(false); 

    const { login } = useContext(StoreContext);

    const toggleLogout = () => {
        setShowLogout(prev => !prev);
    };

    return (
        <div className={`flex h-auto pt-4 fixed z-10 p-2 ${hame ? 'max-sm:h-[16rem]' : 'max-sm:h-16'} transition-all bg-white max-sm:items-start px-[3vw] w-full justify-around max-sm:justify-between`}>

            {/* Logo */}
            <div>
                <Link to='/'>
                    <h1 className='text-3xl cursor-pointer favcolor font-bold'>
                        YumYard.
                    </h1>
                </Link>
            </div>

            {/* NAV MENU */}
            <nav>
                <ul className={`flex gap-12 text-lg 
                    max-sm:flex-col max-sm:gap-4 
                    max-sm:absolute max-sm:top-16 max-sm:left-0 
                    max-sm:w-full max-sm:bg-white 
                    max-sm:items-center max-sm:py-4 shadow-md
                    ${hame ? "max-sm:flex" : "max-sm:hidden"}`}>

                    <a href='#home'
                        onClick={() => { setMenu("Home"); setHame(false); }}
                        className={`${menu === "Home" ? "border-b-2 border-black opacity-100" : "opacity-70"} cursor-pointer transition-all`}>
                        Home
                    </a>

                    <a href='#menu-explore'
                        onClick={() => { setMenu("Menu"); setHame(false); }}
                        className={`${menu === "Menu" ? "border-b-2 border-black opacity-100" : "opacity-70"} cursor-pointer transition-all`}>
                        Menu
                    </a>

                    <a href='#app-download'
                        onClick={() => { setMenu("Mobile-app"); setHame(false); }}
                        className={`${menu === "Mobile-app" ? "border-b-2 border-black opacity-100" : "opacity-70"} cursor-pointer transition-all`}>
                        Mobile-app
                    </a>

                    <a href='#footer'
                        onClick={() => { setMenu("Contact-us"); setHame(false); }}
                        className={`${menu === "Contact-us" ? "border-b-2 border-black opacity-100" : "opacity-70"} cursor-pointer transition-all`}>
                        Contact-us
                    </a>

                </ul>
            </nav>

            {/* RIGHT SIDE ICONS */}
            <div className='flex h-8 gap-8 max-sm:gap-4'>

                <button className='text-2xl max-sm:h-6 max-sm:w-6'>
                    <IoSearch />
                </button>

                <button className='relative max-sm:h-6 max-sm:w-6 text-2xl'>
                    <Link to='/carts'><FaBasketShopping /></Link>
                    <div className='absolute h-2 inset-y-0 ml-3 w-2 rounded-full bg-red-500'></div>
                </button>

                {login ? (
                    <>
                        <button onClick={toggleLogout} className='flex text-3xl'>
                            <MdAccountCircle />
                        </button>
                        <Logout toggle={toggleLogout} showLogout={showLogout} />
                    </>
                ) : (
                    <button
                        onClick={() => setShowLogin(true)}
                        className='hidden max-sm:hidden sm:flex h-8 w-20 rounded-2xl border-black border justify-center items-center hover:bg-orange-100'>
                        Sign In
                    </button>
                )}

                {/* Mobile Icons */}
                <RiAccountCircleFill 
                    onClick={() => setShowLogin(true)} 
                    className='hidden max-sm:flex max-sm:w-6 max-sm:h-6' 
                />

                <GiHamburgerMenu 
                    onClick={() => setHame(!hame)} 
                    className='hidden max-sm:flex max-sm:h-6 max-sm:w-6 cursor-pointer' 
                />
            </div>
        </div>
    )
}

export default Navbar;