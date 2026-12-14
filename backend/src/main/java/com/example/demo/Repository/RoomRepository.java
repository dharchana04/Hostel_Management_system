package com.example.demo.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.demo.Modal.Room;

public interface RoomRepository extends JpaRepository<Room, Long> {
}