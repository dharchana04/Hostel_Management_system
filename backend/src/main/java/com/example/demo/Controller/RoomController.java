package com.example.demo.Controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.Modal.Room;
import com.example.demo.Services.RoomService;

@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
@RestController
@RequestMapping("/api")
public class RoomController {

    private final RoomService rService;

    public RoomController(RoomService rService) {
        this.rService = rService;
    }

    @GetMapping("/rooms")
    public ResponseEntity<List<Room>> getAllRoom() {
        return ResponseEntity.ok(rService.getAllRoom());
    }

    @GetMapping("/rooms/{id}")
    public ResponseEntity<Room> getRoomById(@PathVariable Long id) {
        return rService.getRoomById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/rooms")
    public ResponseEntity<Room> addRoom(@RequestBody Room room) {
        return ResponseEntity.status(HttpStatus.CREATED).body(rService.addRoom(room));
    }

    @PutMapping("/rooms/{id}")
    public ResponseEntity<Room> updateStudent(@PathVariable Long id, @RequestBody Room room) {
        return rService.updateRoom(id, room)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/rooms/{id}")
    public ResponseEntity<String> deleteStudent(@PathVariable Long id) {
        if (rService.deleteRoom(id)) {
            return ResponseEntity.ok("Room deleted");
        }
        return ResponseEntity.notFound().build();
    } 
}
