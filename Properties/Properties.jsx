import React, { useState } from "react";
import SearchBar from "../../components/SearchBar/SearchBar";
import PropertyCard from "../../components/PropertyCard/PropertyCard"; // Đảm bảo import
import "./Properties.css";
import useProperties from "../../hooks/useProperties";
import { PuffLoader } from "react-spinners";

const Properties = () => {
    const { data, isError, isLoading } = useProperties();
    const [filter, setFilter] = useState("");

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
                <PuffLoader color="#4066ff" aria-label="puff-loading" />
            </div>
        );
    }

    // ✅ Kiểm tra `data` trước khi render
    if (!data || data.length === 0) {
        return (
            <div className="wrapper">
                <span>No properties found.</span>
            </div>
        );
    }
    return (
        <div className="wrapper">
            <div className="flexColCenter paddings innerWidth properties-container">
                <SearchBar filter={filter} setFilter={setFilter} />

                <div className="paddings flexCenter properties">
                    {/* {data.map((card, i) => (
                        <PropertyCard card={card} key={i} />
                    ))} */}
                    {data
                        .filter(
                            (property) =>
                                property.title.toLowerCase().includes(filter.toLowerCase()) ||
                                property.city.toLowerCase().includes(filter.toLowerCase()) ||
                                property.country.toLowerCase().includes(filter.toLowerCase())
                        )
                        .map((card, i) => (
                            <PropertyCard card={card} key={i} />
                        ))}
                </div>
            </div>
        </div>
    );
};

export default Properties;
