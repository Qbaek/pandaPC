import React from "react";
import style from "../styles/Home.module.css";

const Pagination = ({ postsPerPage, totalPosts, paginate }) => {
  const pageNumbers = [];
  for (let i = 1; i <= Math.ceil(totalPosts / postsPerPage); i++) {
    pageNumbers.push(i);
  }
  return (
    <div>
      <ul className={style.pageUl}>
        {pageNumbers.map((number) => (
          <li key={number} className={style.pageLi}>
            <span onClick={() => paginate(number)} className={style.pageSpan}>
              {number}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Pagination;
