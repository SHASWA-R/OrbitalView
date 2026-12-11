package com.example.demo.config;

import java.time.LocalDate;
import java.util.List;

import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.entity.Project;
import com.example.demo.entity.ProjectStatus;
import com.example.demo.repository.ProjectRepository;

@Component
@EnableScheduling
public class ProjectStatusScheduler {

    private final ProjectRepository projectRepository;

    public ProjectStatusScheduler(
            ProjectRepository projectRepository) {

        this.projectRepository =
            projectRepository;
    }

    // =========================================================
    // AUTOMATIC EXPIRATION CHECK
    // =========================================================

    @Scheduled(cron = "0 * * * * *")
    @Transactional
    public void checkExpiredProjects() {

        LocalDate today =
            LocalDate.now();

        List<Project> projects =
            projectRepository.findAll();

        for (Project project : projects) {

            /*
             * Completed and cancelled projects should
             * never automatically become expired.
             */
            if (project.getStatus() ==
                    ProjectStatus.COMPLETED ||
                project.getStatus() ==
                    ProjectStatus.CANCELLED) {

                continue;
            }

            if (project.getEndDate() != null &&
                    project.getEndDate()
                        .isBefore(today)) {

                project.setStatus(
                    ProjectStatus.EXPIRED
                );

                projectRepository.save(project);
            }
        }
    }

    // =========================================================
    // STARTUP CHECK
    // =========================================================

    @Scheduled(
        initialDelay = 10000,
        fixedDelay = Long.MAX_VALUE
    )
    public void runOnStartup() {

        checkExpiredProjects();
    }
}