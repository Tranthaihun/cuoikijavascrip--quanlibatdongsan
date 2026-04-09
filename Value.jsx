import React, { useState } from "react";
import { MdOutlineArrowDropDown } from "react-icons/md";
import "./Value.css";

const data = [
  {
    icon: "🏠",
    heading: "House Details",
    detail: "5 bedrooms, 3 bathrooms, large garden, swimming pool.",
  },
  {
    icon: "🚗",
    heading: "Parking Space",
    detail: "2 secure car parking spaces, 24/7 surveillance.",
  },
];

const Value = () => {
  const [expandedIndex, setExpandedIndex] = useState(null);

  const toggleExpand = (index) => {
    setExpandedIndex(expandedIndex === index ? null : index);
  };

  // return (
  //   <section className="value-section">
  //     <div className="container">
  //       <h2 className="section-title">🏡 Property Details</h2>

  //       <div className="feature-grid">
  //         {data.map((item, i) => (
  //           <div
  //             key={i}
  //             className={`feature-card ${expandedIndex === i ? "expanded" : ""}`}
  //             onClick={() => toggleExpand(i)}
  //           >
  //             <div className="feature-header">
  //               <span className="icon">{item.icon}</span>
  //               <span className="primaryText">{item.heading}</span>
  //               <MdOutlineArrowDropDown
  //                 className={`arrow ${expandedIndex === i ? "rotate" : ""}`}
  //                 size={24}
  //               />
  //             </div>
  //             {expandedIndex === i && (
  //               <div className="feature-detail">
  //                 <p className="detail-text">{item.detail}</p>
  //               </div>
  //             )}
  //           </div>
  //         ))}
  //       </div>
  //     </div>
  //   </section>
  // );
};

export default Value;
