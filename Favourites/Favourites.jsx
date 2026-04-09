import React, { useContext, useState } from "react";
import SearchBar from "../../components/SearchBar/SearchBar";
import useProperties from "../../hooks/useProperties";
import { PuffLoader } from "react-spinners";
import PropertyCard from "../../components/PropertyCard/PropertyCard";
import "../Properties/Properties.css";
import UserDetailContext from "../../context/UserDetailContext";

const Favourites = () => {
    const { data, isError, isLoading } = useProperties();
    const [filter, setFilter] = useState("");
    const { userDetails } = useContext(UserDetailContext);

    // Đảm bảo luôn có mảng favourites để tránh lỗi `.includes` trên `undefined`
    const favourites = userDetails?.favourites || [];

    if (isError) {
        return (
            <div className="wrapper">
                <span>Error while fetching data</span>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="wrapper flexCenter" style={{ height: "60vh" }}>
                <PuffLoader
                    height="80"
                    width="80"
                    radius={1}
                    color="#4066ff"
                    aria-label="puff-loading"
                />
            </div>
        );
    }
    return (
        <div className="wrapper">
            <div className="flexColCenter paddings innerWidth properties-container">
                <SearchBar filter={filter} setFilter={setFilter} />

                <div className="paddings flexCenter properties">
                    {
                        // data.map((card, i)=> (<PropertyCard card={card} key={i}/>))

                        data
                            .filter((property) => favourites.includes(property.id))
                            .filter((property) => {
                                const search = filter.toLowerCase();
                                return (
                                    property.title?.toLowerCase().includes(search) ||
                                    property.city?.toLowerCase().includes(search) ||
                                    property.country?.toLowerCase().includes(search)
                                );
                            })
                            .map((card, i) => (
                                <PropertyCard card={card} key={i} />
                            ))
                    }
                </div>
            </div>
        </div>
    );
};

export default Favourites;
