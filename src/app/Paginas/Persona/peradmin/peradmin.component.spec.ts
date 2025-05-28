import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PeradminComponent } from './peradmin.component';

describe('PeradminComponent', () => {
  let component: PeradminComponent;
  let fixture: ComponentFixture<PeradminComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PeradminComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PeradminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
