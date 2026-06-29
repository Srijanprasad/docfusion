package com.docfusion.mapper;

import com.docfusion.dto.response.UserResponse;
import com.docfusion.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface UserMapper {

    @Mapping(target = "roleType", expression = "java(user.getRoleType().name())")
    @Mapping(target = "id", source = "id")
    UserResponse toResponse(User user);
}
