import { Link } from "react-router-dom";

const Logout = ({showLogout, toggle}) => {
    
    return (
        <>
           {showLogout &&(
                <div className='logpro h-18 overflow-hidden transition-all flex items-center justify-between absolute flex-col py-1 bg-slate-100 left-[85.7vw] rounded-lg top-[6.5vh] z-40'>
                    <Link onClick={toggle} to="/profile" className='text-lg w-20 flex justify-center bg-slate-100 hover:bg-slate-200'>Profile</Link>
                    <button className='text-lg w-20 text-red-500 bg-slate-100 hover:bg-slate-200'>LogOut</button>
                </div>
        )}
        </>
    );
};

export default Logout;
