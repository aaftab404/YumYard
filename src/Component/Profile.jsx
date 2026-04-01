import React from 'react'

const Profile = () => {
  return (

        <div className="min-h-screen bg-gray-100 flex justify-center items-center">
            <div className="bg-white shadow-lg rounded-lg p-6 w-4/5 max-w-2xl">
                <div className="flex items-center space-x-6">
                    <img
                        className="h-24 w-24 rounded-full object-cover"
                        src="https://via.placeholder.com/150"
                        alt="Profile"
                    />
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">John Doe</h2>
                        <p className="text-gray-700">@johndoe</p>
                        <p className="text-gray-500">Foodie | Blogger | Critic</p>
                    </div>
                </div>

                <div className="mt-6">
                    <h3 className="text-xl font-semibold text-gray-900">Favorite Restaurants</h3>
                    <ul className="mt-4 space-y-4">
                        <li className="bg-gray-100 p-4 rounded-lg shadow-md">
                            <h4 className="text-lg font-bold text-gray-800">Restaurant A</h4>
                            <p className="text-gray-600">Cuisine: Italian</p>
                        </li>
                        <li className="bg-gray-100 p-4 rounded-lg shadow-md">
                            <h4 className="text-lg font-bold text-gray-800">Restaurant B</h4>
                            <p className="text-gray-600">Cuisine: Indian</p>
                        </li>
                        <li className="bg-gray-100 p-4 rounded-lg shadow-md">
                            <h4 className="text-lg font-bold text-gray-800">Restaurant C</h4>
                            <p className="text-gray-600">Cuisine: Chinese</p>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
  )
}

export default Profile
