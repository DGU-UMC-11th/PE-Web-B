package com.umc.movie.dto;

// addToFavorites=false면 favorite는 null
public record MovieRecordResponse(RatingResponse rating, FavoriteResponse favorite) {}
