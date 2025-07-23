import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InformacionsriComponent } from './informacionsri.component';

describe('InformacionsriComponent', () => {
  let component: InformacionsriComponent;
  let fixture: ComponentFixture<InformacionsriComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [InformacionsriComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InformacionsriComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
