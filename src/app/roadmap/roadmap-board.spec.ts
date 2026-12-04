import { describe, expect, it, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { RoadmapBoard } from './roadmap-board';
import { RoadmapService } from './roadmap.service';
import { RoadmapData } from './roadmap.models';

const ROADMAP: RoadmapData = {
  lastUpdated: '2026-01-01T00:00:00Z',
  items: [
    {
      title: 'Active work',
      description: 'In **progress**',
      status: 'in-progress',
      priority: 'high',
      category: 'Feature',
      timeline: 'Short-Term',
    },
    {
      title: 'Planned work',
      description: 'Coming soon',
      status: 'todo',
      priority: 'medium',
      category: 'Backend',
    },
    {
      title: 'Shipped work',
      description: 'Done',
      status: 'done',
      priority: 'low',
      category: 'Design',
    },
  ],
};

describe('RoadmapBoard', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RoadmapBoard],
      providers: [{ provide: RoadmapService, useValue: { fetchRoadmap: () => of(ROADMAP) } }],
    }).compileComponents();
  });

  it('renders items in their status columns', async () => {
    const fixture = TestBed.createComponent(RoadmapBoard);
    await fixture.whenStable();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('.roadmap-card')).toHaveLength(3);
    expect(element.querySelector('.roadmap-column.in-progress')?.textContent).toContain(
      'Active work',
    );
    expect(element.querySelector('.roadmap-column.todo')?.textContent).toContain('Planned work');
    expect(element.querySelector('.roadmap-column.done')?.textContent).toContain('Shipped work');
  });

  it('renders inline markdown in descriptions', async () => {
    const fixture = TestBed.createComponent(RoadmapBoard);
    await fixture.whenStable();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('In progress');
  });

  it('shows the error state when loading fails', async () => {
    TestBed.overrideProvider(RoadmapService, {
      useValue: {
        fetchRoadmap: () =>
          throwError(() => new Error('GitHub unavailable')) as Observable<RoadmapData>,
      },
    });
    await TestBed.compileComponents();

    const fixture = TestBed.createComponent(RoadmapBoard);
    await fixture.whenStable();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Could not load roadmap. Please try again later.',
    );
  });
});
