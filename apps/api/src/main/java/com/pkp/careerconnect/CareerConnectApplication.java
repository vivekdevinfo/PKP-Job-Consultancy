package com.pkp.careerconnect;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class CareerConnectApplication {
    public static void main(String[] args) {
        SpringApplication.run(CareerConnectApplication.class, args);
    }
}
