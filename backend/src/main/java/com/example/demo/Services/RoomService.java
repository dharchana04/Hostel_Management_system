package com.example.demo.Services;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.example.demo.Modal.Room;
import com.example.demo.Repository.RoomRepository;

@Service
public class RoomService {

    private final RoomRepository roomRepo;

    public RoomService(RoomRepository roomRepo) {
        this.roomRepo = roomRepo;
    }

    public List<Room> getAllRoom() {
        return roomRepo.findAll();
    }

    public Optional<Room> getRoomById(Long id) {
        return roomRepo.findById(id);
    }

    public Room addRoom(Room room) {
        return roomRepo.save(room);
    }

    public Optional<Room> updateRoom(Long id, Room newData) {
        return roomRepo.findById(id).map(existing -> {
            existing.setNo(newData.getNo());
            existing.setBlock(newData.getBlock());
            existing.setCapacity(newData.getCapacity());
            existing.setTime(newData.getTime());
            return roomRepo.save(existing);
        });
    }

    public boolean deleteRoom(Long id) {
        if (!roomRepo.existsById(id)) {
            return false;
        }
        roomRepo.deleteById(id);
        return true;
    }
}
